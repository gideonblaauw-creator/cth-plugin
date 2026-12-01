# Datalab “money shot” sim video rendering strategy

**Status:** Draft strategy · **Awaiting Gideon's approval** before any deploy or public posting.  
**Date:** 2026-12-01 (COT). **Model lock:** `composer-2.5`, Fast OFF.  
**Scope:** Pure **marketing** clips for CTH Datalab territorial digital twins (Mompox flood, Bolívar AirTwin plume). Every deliverable carries an on-screen **Simulación ilustrativa / Illustrative simulation** label.  
**Dropped for now:** GPU paths (Blender CPU parked per PR #202; Unreal/headless GPU out of budget).  
**Working baseline:** `tools/twin-render` — Playwright frame-by-frame capture of MapLibre twins + ffmpeg encode ([PR #201](https://github.com/gideonblaauw-creator/cth-plugin/pull/201)). Territory reuse contract: `decks/datalab-free-twin/territory.json` ([PR #203](https://github.com/gideonblaauw-creator/cth-plugin/pull/203)).  
**Visual benchmark:** Hightopo GIS flood reel — stylized twin, **bright** water in streets, **high** camera, phone-legible labels.

---

## 1. Recommendation (one paragraph)

Ship the money-shot package as a **CPU-only, deterministic browser pipeline**: polish **in-twin** flood/plume readability (Strategy 1) on live MapLibre twins, capture **clean passes** with `twin-render`, then **brand and punch up motion** in a fixed Remotion template (Strategy 2 fallback: ffmpeg + MLT on the VPS). Optionally add a **Cesium/deck.gl reference scene** (Strategy 3) only where extruded OSM buildings or alternate terrain sell the story better than MapLibre 3D; reuse the same shot JSON and idle-wait contract. Use **Strategy 5 (CPU-only open-source)** sparingly for 5–10 s social hooks: honest default is a **hybrid** (depth parallax + Remotion water/smoke + RIFE), not full diffusion on CPU. Always composite under the illustrative label. Budget stays near zero: OVH VPS (**assume 8–16 vCPU, 32–64 GB RAM**, no GPU), SwiftShader Chromium, ffmpeg, Remotion CLI — no rented GPU, no paid API tiers.

### Pipeline diagram

```mermaid
flowchart LR
  subgraph data["Data & config"]
    TJ["territory.json"]
    OD["Open data layers\nOSM · Terrarium · JRC · VIDA"]
    SH["shots/*.json\n(twin-render)"]
  end
  subgraph scene["Twin scene"]
    ML["MapLibre twin\n(primary)"]
    ALT["Cesium / deck.gl\n(optional alt)"]
  end
  subgraph cap["Capture passes"]
    PW["Playwright PNG\nper frame"]
    PASS["Passes: beauty,\nUI-off, depth mask"]
  end
  subgraph post["Post template"]
    RM["Remotion / ffmpeg\ncompositor"]
    FX["2D water / smoke FX\nlegends · counters"]
    BR["Brand: logo · ES/EN\nillustrative label · CTA"]
  end
  subgraph ai["AI inserts (optional)"]
    KF["Keyframe still\nfrom twin poster"]
    GEN["Veo / Runway / Wan…\n5–10 s teaser"]
  end
  subgraph out["Deliverables"]
    WEB["16:9 · 9:16 · 1:1\nwebm + mp4"]
    SOC["WhatsApp + web sizes\nposters · captions"]
  end
  TJ --> ML
  TJ --> ALT
  OD --> ML
  OD --> ALT
  SH --> PW
  ML --> PW
  ALT --> PW
  PW --> PASS
  PASS --> RM
  FX --> RM
  BR --> RM
  KF --> GEN
  GEN --> RM
  RM --> WEB
  RM --> SOC
```

---

## 2. Strategies (1, 2, 3, 5)

### Strategy 1 — Browser capture polish (in-twin effects + deterministic capture)

| Dimension | Detail |
|-----------|--------|
| **Produces** | Master map passes: orbit, flood rise, plume drift; raw `gemelo-walkthrough.mp4` / `.webm` at 1080p-class viewport. |
| **Tools** | [`tools/twin-render`](https://github.com/gideonblaauw-creator/cth-plugin/tree/cursor/twin-render) (Playwright, [MapLibre GL JS](https://maplibre.org/maplibre-gl-js/docs/)), twin JS hooks (`__mompoxMapCtl`, `__cthTwinMap`, plume refresh). ffmpeg encode helpers in-repo. |
| **Cost** | **$0** incremental (CPU + disk on existing VPS). |
| **Time per clip** | **15–45 min** wall clock after shot JSON is stable (11 s @ 30 fps ≈ 330 frames; SwiftShader-bound). |
| **Quality vs benchmark** | **3.5 / 5** today — readable flood/plume, orbit works; water **brightness** and street fill may lag Hightopo until fill styling + post (Strategy 2). |
| **Risks** | Tile load stalls, map idle timeouts, subtle freezes if `frame_apply` and UI sliders desync; SwiftShader colour banding. |
| **When to use** | **Default** for every money-shot shot that exists on production twins (Mompox `gemelo-3d`, Bolívar `gemelo-aire`). |

**Polish backlog (in-twin):**

- Flood: DEM-masked fill, brighter cyan-green water (`#69B5FA` / `#B2EEFA` range per Datalab palette), building footprint clip so water reads in **streets**.
- Plume: particle or haze layer tuned for contrast on navy basemap; wind/hour sliders already keyframed in shot JSON.
- Determinism: fixed `viewport`, `fps`, `duration_s`, `tracks` + `frame_apply.js`; wait `map.loaded() && !map.isMoving()` before each PNG (existing renderer contract).
- On-screen illustrative label baked in capture **or** overlaid only in Strategy 2 (prefer post overlay for one template).

---

### Strategy 2 — Post-production motion template (Remotion, ffmpeg, or MLT)

| Dimension | Detail |
|-----------|--------|
| **Produces** | Finished marketing cuts: titles, KPI counters, split before/after, logo, bilingual illustrative strip, **Solicitar piloto** end card, compressed web/WhatsApp variants. |
| **Tools** | [Remotion](https://www.remotion.dev/) (React, CLI render on CPU — `npx remotion render`), **ffmpeg** filters ([docs](https://ffmpeg.org/ffmpeg.html)), optional [MLT Framework](https://www.mltframework.org/) for non-dev edits. Brand assets: `brand/datalab-logo-2026-11/`. |
| **Cost** | **$0** (OSS; VPS CPU time only). |
| **Time per clip** | **30–90 min** first territory (template); **10–20 min** per shot once props are wired to `shots/*.json` metadata. |
| **Quality vs benchmark** | **4 / 5** with manual grade — 2D water/smoke enhancement and vignette can match Hightopo **pop** without 3D engine cost. |
| **Risks** | Template drift across territories; over-heavy FX that contradict “illustrative simulation” tone; export size over WhatsApp cap without two-pass encoding. |
| **When to use** | **Every** externally visible clip after Strategy 1 capture; mandatory for hero, social, vertical, and CTA end card. |

**Template layers (top to bottom):**

1. Map pass (from twin-render).
2. Optional masked 2D water/smoke loop (screen blend, clipped to flood mask export).
3. UI chrome: territory name, scenario readout (“+2 m ilustrativo”), CleantechHUB Datalab logo.
4. Persistent **Simulación ilustrativa / Illustrative simulation** (safe zone, ≥14 px effective on 390 px-wide preview).
5. End card + CTA (ES primary, EN variant comp).

**ffmpeg size pass (example):**

```bash
ffmpeg -i hero_master.mp4 -vf "scale=1080:-2" -c:v libx264 -crf 26 -preset slow -movflags +faststart \
  -c:a aac -b:a 96k -fs 9M hero_web.mp4
```

---

### Strategy 3 — Open 3D engine scene template (CesiumJS / deck.gl)

| Dimension | Detail |
|-----------|--------|
| **Produces** | Alternate beauty pass: OSM/Google-Microsoft building extrusions, global terrain, optional Animated water/plume deck.gl layers; same duration/orbit as MapLibre shots. |
| **Tools** | [CesiumJS](https://cesium.com/platform/cesiumjs/), [deck.gl](https://deck.gl/), [Ion OSS terrain](https://cesium.com/ion/) (mind token/quota) or self-hosted Terrarium mesh; capture via **same** Playwright rig pointed at static `engine-template.html` per territory. |
| **Cost** | **$0–low** — Cesium Ion free tier for dev; production tokens may need Infisical-held key (no secrets in repo). |
| **Time per clip** | **2–4 h** first template; **45–90 min** per territory port; capture time similar to Strategy 1. |
| **Quality vs benchmark** | **4 / 5** for “city dollhouse” orbit; flood may look **less** street-realistic than MapLibre custom fill unless custom shader work. |
| **Risks** | Ion quota, heavier bundle, third-party building attribution; diverging maintenance from MapLibre production twins. |
| **When to use** | Department-scale **hero orbit** when extruded skylines sell the pilot; **not** a blocker for Week 1 Mompox/Bolívar if MapLibre 3D suffices. Compare A/B in QC gate. |

**Integration rule:** `territory.json` `centre`, `bbox`, `scenarios.floodLevelsM` drive engine init; export `shots/<id>-cesium.json` mirroring MapLibre shot schema.

---

### Strategy 5 — open-source AI video on CPU (teasers only)

**Scope:** 5–10 s **illustrative marketing** teasers from a **twin still** (water rising, smoke drifting). **Hard constraints for this desk:** open weights + open inference code, **commercial use cleared**, **CPU-only** on the OVH VPS (no GPU, no rented GPU, no paid-service free tiers). **VPS planning assumption:** 8–16 vCPU, 32–64 GB RAM (adjust times if the box is smaller).

**Bottom line:** No mainstream **image-to-video diffusion** model is **practical on CPU** for a 5 s, 480p/720p, geography-locked clip in interactive time. LTX 2B distilled reports **~126 s** for **8 denoise steps on 3 frames** at 512×320 on CPU, with **BF16 VAE decode >20 min** per clip ([CPU/NPU bake-off note](https://gitcode.com/weasonlee/ltx-video)). Wan **I2V** needs **14B** (I2V-480P/720P) or **Wan2.2 TI2V-5B** — both are **GPU-first**; Wan2.1 **T2V-1.3B** is Apache-2.0 but **text-only** (no twin still conditioning). **Recommended pick is a hybrid**, not pure diffusion.

#### Comparison table (open-source / open-weights)

| Model / route | Repo | Licence (commercial) | Params | I2V? | CPU feasibility (evidence) | Est. wall time 5 s 480p–720p @24–30 fps on 8–16 vCPU | Water / smoke quality | Risks |
|---------------|------|----------------------|--------|------|---------------------------|------------------------------------------------------|----------------------|-------|
| [Wan2.1-T2V-1.3B](https://github.com/Wan-Video/Wan2.1) | [Wan-Video/Wan2.1](https://github.com/Wan-Video/Wan2.1) | **Apache-2.0** | 1.3B | **No** (T2V only) | MLX: **~90 s/DiT step**, ~10 GB RAM (81 frames); x86 CPU ≫ GPU time | **3–12 h** overnight guess (40–50 steps × 81 latents); not interactive | Can look fluid; **geometry drifts** off twin still | Wrong task for map still; Colombia/EU ops still OK on Apache |
| [Wan2.1-I2V-14B-480P](https://github.com/Wan-Video/Wan2.1) | same | **Apache-2.0** | 14B | **Yes** | Official tables are **GPU-only**; MLX I2V **~250 s/step**, ~39 GB RAM | **Days** on CPU | Strong I2V motion | Impractical on VPS CPU |
| [Wan2.2-TI2V-5B](https://github.com/Wan-Video/Wan2.2) | [Wan-Video/Wan2.2](https://github.com/Wan-Video/Wan2.2) | **Apache-2.0** | 5B | **Yes** (TI2V) | 720p@24fps on **RTX 4090-class** GPU in docs; **no credible CPU timing** | **12–48 h+** guess | Good motion if it finishes | Weight download ~10 GB+; still CPU-hostile |
| [LTX-Video 2B distilled](https://github.com/Lightricks/LTX-Video) | Lightricks/LTX-Video | **Community license**: OK commercial if CTH **&lt;$10M ARR** ([terms](https://ltx.io/model/license)); Attachment A restrictions | 2B | Yes (I2V workflows) | **~126 s** for 8 steps × **3 frames** 512×320; **VAE decode impractical on CPU** | **&gt;30 min–2 h+** per short clip if VAE runs on CPU | Stylized; water OK | Licence threshold; VAE bottleneck |
| [LTX-2.x](https://github.com/Lightricks/LTX-2) (if used open) | Lightricks | Same community **$10M** gate for weights | 2B+ | Yes | GPU-oriented; CPU parity unknown | Not practical CPU | — | Do not assume Apache on weights |
| [CogVideoX-2B](https://github.com/zai-org/CogVideo) | zai-org/CogVideo | **Apache-2.0** (2B) | 2B | **No** | GPU **~90 s**/clip A100 @50 steps; `sequential_cpu_offload` = “very slow” | **Many hours** | T2V only | No twin still lock-in |
| [CogVideoX-5B-I2V](https://github.com/zai-org/CogVideo) | same | **CogVideoX LICENSE** (not Apache); review card | 5B | **Yes** | Same CPU offload pattern | **Many hours** | Better I2V | Custom licence; legal review |
| [HunyuanVideo-1.5 step-distill I2V](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5) | Tencent-Hunyuan/HunyuanVideo-1.5 | **Tencent Hunyuan Community**; **not EU/UK/KR**; commercial allowed elsewhere | ~8.3B class | **Yes** (8–12 step distill) | GPU-first 480p/720p | CPU **not viable** | Strong | Territory + licence geography |
| [Mochi 1](https://github.com/genmoai/mochi) | genmoai/mochi | **Apache-2.0** | ~10B | **No** (T2V) | **~60 GB VRAM** even with `cpu_offload` (still needs GPU) | N/A on CPU VPS | Smoke-like T2V | Text-only; GPU RAM |
| [Stable Video Diffusion XT](https://huggingface.co/stabilityai/stable-video-diffusion-img2vid-xt) | diffusers | **Stability AI Open Community** (review) | ~1B UNet | **Yes** | Docs assume CUDA + `cpu_offload`; CPU-only path undocumented | **Hours+** | Good generic motion | Licence + CPU pain |
| [AnimateDiff + SD1.5](https://github.com/guoyww/AnimateDiff) / [Lightning](https://huggingface.co/ByteDance/AnimateDiff-Lightning) | diffusers / [tt-animatediff](https://github.com/tenstorrent/tt-animatediff) | **CreativeML OpenRAIL-M** (use restrictions) | ~1B + adapter | Weak I2V (img2img hack) | CPU Lightning **~20 s/frame** reported (4-step, 512², 8 frames) | **~30–90 min** for short GIF-scale; **not 5 s 720p** without heavy interpolation | Abstract smoke OK | Not map-faithful; OpenRAIL |
| [Depth Anything V2 Small](https://github.com/DepthAnything/Depth-Anything-V2) + [parallax-anything](https://github.com/working-codes-demo/parallax-anything) | see repos | **Apache-2.0** (ViT-S only; Base/Large **CC-BY-NC**) | 25M depth | N/A (2.5D) | **Explicit CPU path** `--device cpu` | **5–15 min** for 5 s 720p30 incl. depth | Parallax “AI feel”; **water needs overlay** | Depth errors on flat water; use Remotion flood mask |
| [Practical-RIFE](https://github.com/hzwer/Practical-RIFE) | hzwer/Practical-RIFE | **MIT** | ~30M | N/A (interp) | CPU **~0.34 s/frame** @720p cited (MNN-CPU); PyTorch higher | **1–5 min** to 4× between sparse keys | Smooths motion; **no new physics** | Smear on large motion |
| [FILM](https://github.com/google-research/frame-interpolation) | google-research/frame-interpolation | **Apache-2.0** (archived) | — | N/A | OpenVINO notebook **~7 s/frame** CPU (Ultra 7) | **~6–12 min** for 150 frames if 1 mid/frame | Interpolation only | Repo archived; TF2 stack |
| [OpenVINO FILM notebook](https://docs.openvino.ai/) | Intel | Apache-2.0 model | — | N/A | CPU-optimized path | Similar to FILM | — | Extra Intel stack on VPS |
| ComfyUI **CPU** + SVD / Wan | community | varies | — | Yes | Theoretic; **no production CPU SLA** | Unbounded | — | Ops complexity |
| [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp) video | leejet/stable-diffusion.cpp | Per bundled weights | varies | Partial / experimental | Community reports **GPU-first**; CPU video immature | **Unknown**, treat as R&D | — | Not Hands-ready |

#### Recommended pick (primary)

**Hybrid — “2.5D twin teaser” (CPU-practical, Apache/MIT stack):**

1. **Input:** `gemelo-walkthrough-poster.jpg` from `tools/twin-render` (Mompox flood hero bearing).
2. **Depth parallax:** [Depth Anything V2 **Small** (ViT-S)](https://github.com/DepthAnything/Depth-Anything-V2) + [parallax-anything](https://github.com/working-codes-demo/parallax-anything) — motion `dolly` or `crane`, **5 s**, **720p**, `--device cpu`.
3. **Illustrative flood / plume (non-diffusion):** Remotion (Strategy 2) — masked cyan water rise or haze drift **on top of** parallax plate (same colours as MapLibre twin); export sparse keyframes (e.g. 0 / +2 m / 0) if needed.
4. **Temporal polish:** [Practical-RIFE](https://github.com/hzwer/Practical-RIFE) **4.25** or **4.25.lite** — `multi=2` or `multi=4` between key states (MIT, CPU-friendly).
5. **Finish:** Remotion comp — bilingual **Simulación ilustrativa / Illustrative simulation**, Datalab logo, ≤10 MB / ≤4 MB exports.

**Why:** Preserves **twin geography** (no diffusion hallucination), meets **licence** bar (Apache-2.0 depth + MIT RIFE), and fits **8–16 vCPU** wall times (**~8–20 min** end-to-end per 5 s 720p teaser once scripted).

**Expected render time (primary):** **8–20 min/clip** warm cache; first depth download + model load add **~5–10 min**.

**Licence (primary stack):** Depth Anything V2 **Small** — **Apache-2.0**; parallax-anything — **Apache-2.0**; Practical-RIFE — **MIT**; Remotion — MIT (tooling).

#### Fallback pick

**Raster keyframe bridge (no diffusion):** Export **6–10 PNG keyframes** from the live twin (flood slider / plume params via `twin-render` or manual Playwright stills) → **Practical-RIFE** `multi=4` to 5 s @24 fps → Remotion label pass.

**Why:** Same fidelity as Strategy 1; fastest CPU path (**~3–8 min/clip**); zero generative licence risk beyond MIT.

**Optional overnight R&D only (not default):** **Wan2.1-T2V-1.3B** text prompt inspired by the still — **Apache-2.0**, but **not I2V**; run only as a **B-roll abstract** layer under heavy illustrative labelling if Gideon wants a one-off experiment (**3–12 h** CPU).

#### Minimal pipeline diagram (Strategy 5)

```text
twin still (PNG) ──► Depth Anything V2 Small (CPU) ──► parallax-anything (5 s MP4)
                                                           │
Remotion masks (water / smoke FX) ◄────────────────────────┘
         │
         ▼
Practical-RIFE (optional tighten) ──► Remotion (label + logo + CTA) ──► mp4/webm
```

#### Hands ticket skeleton — VPS CPU smoke test (Mompox poster)

```yaml
desk: CTH Datalab
folder: /opt/claude-files/Projects/Datalab/video-teaser-cpu-smoke
cursor_workspace: cth-plugin
done-when: >
  One 5 s teaser at 1280×720 (or 854×480 if RAM-bound) from Mompox
  gemelo-walkthrough-poster.jpg using Depth Anything V2 Small + parallax-anything
  on CPU only; wall time logged; MP4 composited in Remotion with bilingual
  illustrative label full duration; total job wall time ≤ 90 min; artifact paths
  in PR/review only — no public deploy.
model: composer-2.5 (fast=false)
files:
  - docs/datalab/sim-video-strategy.md
  - tools/twin-render/README.md
  - review/mompox-teaser-cpu/**
read-budget: 30 files / 200 KB max per file
lane: github-pr
tier: 0
hitl: nothing sent/posted/paid/deployed
context: |
  VPS: OVH CPU-only, no apt GPU drivers, no rented GPU. Clone parallax-anything +
  Depth-Anything-V2 (ViT-S weights only). Input still from twin-render output or
  decks/datalab-free-twin/review screenshot. Time cap: abort and document if any
  single stage exceeds 45 min (likely diffusion); hybrid path must finish ≤90 min.
  Commercial licence check in PR body. Do not install Runway/Veo/Kling/Luma APIs.
prove_eng: before-after
reviewer: CTH Datalab
```

**Produces:** 5–10 s stylized motion for social only; **never** the sole pilot proof. **Quality vs Hightopo:** hybrid **~3/5** motion glamour, **~4.5/5** geo fidelity; pure CPU diffusion **not competitive**.

**Keyframe source:** `gemelo-walkthrough-poster.jpg` or dedicated `still_4k.png` from Playwright at hero bearing.

---

## 3. Standard money-shot shot list (per territory)

| Shot | Duration | Aspect | Primary strategy | Notes |
|------|----------|--------|------------------|-------|
| Hero orbit | 15 s | 16:9 | **1** + **2** | 360° bearing track; high pitch (~60°); Datalab logo lower third. |
| Flood / plume rise | 10 s | 16:9 | **1** + **2** | Mompox: flood 0→+2 m→0; Bolívar: plume on, hour/wind paired (existing shot JSON). |
| Before / after split | 12 s | 16:9 | **2** (comp) | **1** supplies both plates (t=0 vs t=0.5); wipe at centre. |
| Data-overlay close-up | 8 s | 16:9 | **1** + **2** | Zoom track + layer legend; “Datos de ejemplo” where applicable. |
| Social cut | 6 s | 1:1 | **2** | Fastest beat of rise + label; ≤4 MB WhatsApp export. |
| Vertical cut | 15 s | 9:16 | **2** | Reframe 16:9 master with safe title zone; same illustrative strip. |
| End card + CTA | 5 s | 16:9 + 9:16 | **2** | **Solicitar piloto** + `capture.sourceTwinUrl` QR optional. |
| Optional skyline hero | 15 s | 16:9 | **3** | Department bbox orbit when extrusions beat MapLibre pitch. |
| Optional social teaser | 5–10 s | 9:16 | **5** + **2** | AI motion from poster; never without illustrative label. |

---

## 4. Deliverable specs

| Spec | Value |
|------|--------|
| **Master** | 16:9 **1920×1080**, 30 fps (or 24 fps for cinematic export — one fps per package). |
| **Vertical** | **1080×1920** 9:16, safe margins 8% top/bottom for Stories/Reels UI. |
| **Square** | **1080×1080** 1:1, centre-weighted map. |
| **Web embed** | **≤10 MB** per clip; H.264 **mp4** `yuv420p`, `+faststart`; **VP9 webm** for site hero (second pass). |
| **WhatsApp** | **≤4 MB**; max 720p width acceptable; mono/stereo AAC ≤96 kbps; test on Android preview. |
| **Posters** | JPG **1920×1080**, mid-scenario frame + end card still; WebP optional for site. |
| **Captions** | **SRT/WebVTT** ES primary, EN variant; burn-in only for illustrative strip (bilingual one line). |
| **Colour** | Datalab navy/cyan/green (`#0C498A`, `#69B5FA`, `#2D6A4F`, `#95D5B2`); Titillium Web / Open Sans on graphics. |
| **Legal strip** | **Simulación ilustrativa / Illustrative simulation** visible entire duration on marketing cuts. |

---

## 5. Phased build plan and Hands tickets

Assumptions: merge **PR #201** (twin-render) and land **PR #203** (territory template) before Week 1 render batch; no VPS deploy until Gideon GO.

### Week 1 — Strategies 1 + 2 (Mompox + Bolívar)

| Ticket theme | `done-when` (summary) | Est. steps | Key paths |
|--------------|----------------------|------------|-----------|
| W1-a In-twin flood/plume polish | Water/plume pass QC still @ 390 px width matches brightness checklist | ~12 | Production twin JS (Mompox/Bolívar), colour tokens |
| W1-b Shot JSON package | `shots/mompox-money-*.json`, `shots/bolivar-money-*.json` cover shot list §3 | ~8 | `tools/twin-render/shots/` |
| W1-c Batch capture smoke | `render.mjs` completes both territories; freezedetect clean | ~6 | `tools/twin-render/render.mjs` |
| W1-d Remotion template v0 | One composition renders hero + rise + end card ES | ~15 | New `tools/datalab-video-template/` (proposed) |
| W1-e Export matrix | All specs §4 for both territories in `review/` artifact folder | ~10 | ffmpeg scripts, caption files |

**Hands ticket skeleton (example W1-d):**

```yaml
desk: CTH Datalab
folder: cth-plugin/tools/datalab-video-template
done-when: Remotion CLI renders mompox-hero-16x9.mp4 under 10 MB with illustrative label visible full duration
model: composer-2.5 (fast=false)
files: tools/datalab-video-template/**, brand/datalab-logo-2026-11/**
read-budget: 40 files / 200 KB max per file
lane: github-pr
tier: 0
hitl: nothing sent/posted/paid/deployed
```

### Week 2–3 — Strategy 3 template

| Ticket theme | `done-when` | Est. steps |
|--------------|-------------|------------|
| W2-a Cesium/deck scaffold | `engine-template/` loads `territory.json`, extrusions on | ~14 |
| W2-b Shot parity | One orbit shot captured via twin-render rig | ~8 |
| W2-c A/B QC report | Side-by-side vs MapLibre with checklist scores | ~6 |

### Ongoing — Strategy 5 teasers

| Ticket theme | `done-when` | Est. steps |
|--------------|-------------|------------|
| O-a CPU hybrid smoke | 5 s Mompox poster teaser per Strategy 5 Hands skeleton; wall time ≤90 min | ~12 |
| O-b RIFE keyframe path | 6-key Mompox flood stills → RIFE → Remotion label | ~8 |
| O-c Composite SOP | Teaser always routed through Remotion template | ~6 |

**Total Hands estimate (first package):** ~**99 steps** across phases (within ~50-step cap **per ticket**, not one mega-ticket).

---

## 6. Quality gate (by-eye; never pass on logs alone)

**Benchmark:** Hightopo GIS flood clip — stylized twin, bright water in streets, high camera, phone-readable labels.

| Check | Method | Pass |
|-------|--------|------|
| Camera height / pitch | Compare to benchmark still; pitch ≥55° on hero | Orbit reads “overview”, not street-level |
| Water / plume brightness | View at **390 px** width (iPhone logical) | Streets/water distinguishable without squinting |
| Label legibility | Illustrative strip + territory title | Readable at 390 px; no collision with platform chrome |
| No frozen frames | `ffmpeg -i out.mp4 -vf freezedetect=n=0.003:d=1.5 -f null - 2>&1 \| grep freeze` | No unexpected freezes >1.5 s (see `skills/blender-headless-video/SKILL.md` QC table) |
| Illustrative label | Scrub 0%, 50%, 100% | Bilingual strip **always** visible on marketing exports |
| Map idle integrity | Spot-check contact sheet / every 30th frame | No half-loaded tiles, no stuck plume frame |
| Audio (if any) | `ffprobe` start ≈0 | Mux aligned |
| File size | `ls -lh` | Web ≤10 MB, WhatsApp ≤4 MB |
| Brand | Manual | Datalab logo, CTH palette, no forbidden hues |

**Sign-off:** Datalab desk by-eye PASS attached to PR (screenshots + contact sheet); logs supplement, do not replace eyes.

---

## 7. Reuse — new territory from `territory.json`

**Config source (PR #203):** copy `decks/datalab-free-twin/territories/bolivar/` → `territories/<id>/`, edit `territory.json` (`id`, `centre`, `bbox`, `scenarios.floodLevelsM`, `layers`, `capture`).

**Money-shot wiring:**

1. **Twin URL** — set `capture.sourceTwinUrl` and map `url` in new `tools/twin-render/shots/<id>-*.json` (local proxy: `node decks/datalab-free-twin/tools/proxy-server.mjs`).
2. **Scenario range** — map `scenarios.floodLevelsM` to slider keyframes in shot JSON (Mompox pattern: `selector` `#flood-slider` + `frame_apply` calling `setFloodLevel`).
3. **Layer toggles** — `layers.*` flags determine which setup clicks run in `setup[]` (plume button ids for air twins).
4. **Capture batch** — `node render.mjs shots/<id>-hero.json --out review/<id>/raw`.
5. **Post** — Remotion props file `review/<id>/manifest.json` lists shot basenames, ES/EN titles, CTA URL from `territory.json`.
6. **Deliverables** — `review/<id>/deliverables/` holds mp4/webm/posters/captions per §4.

**Schema fields → marketing copy (examples):**

| `territory.json` field | Video use |
|------------------------|-----------|
| `name`, `subtitle` | Title lower third |
| `scenarios.floodLevelsM` | Counter “+N m (ilustrativo)” |
| `capture.reportPdfUrl` | End card “Ver informe” (gated in product, not in clip) |
| `sourceTwinUrl` | CTA link / QR |

---

## References

- PR #201 — twin-render deterministic capture  
- PR #203 — territory template + capture layer  
- PR #202 — Blender CPU pilot (**parked**)  
- `docs/brand-rules.md` — Datalab naming and colours  
- `brand/datalab-logo-2026-11/README.md` — logo assets  
- Hightopo GIS flood benchmark (desk reference reel, not in repo)

---

*Awaiting Gideon's approval — internal strategy draft only.*