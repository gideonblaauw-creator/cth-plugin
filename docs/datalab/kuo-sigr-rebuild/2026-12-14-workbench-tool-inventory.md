# KUO SIGR rebuild — workbench tool inventory (read-only)

**Date:** 2026-12-14 (UTC)  
**Goal:** Rebuild Datatón 2026 winner **KUO** (team 19) MVP clip — 23 s, 900×900, silent CAD-style sim (SIGR smart bin classifies a plastic bottle as *potencialmente aprovechable* and routes to compartment) as a **Datalab-branded** looping 1080p product simulation and optional **Product Sandbox** page (bin + classification panel + slider).  
**Constraint:** This document inventories existing workbench assets only; no deploy or live-site changes.

**Datalab palette target:** `#0C498A` `#B2EEFA` `#9DC384` `#669348` `#69B5FA` · self-hosted **Open Sans** where fonts are controlled in-repo.

---

## 1. `cth-plugin` — skills, tools, and prior sims

### 1.1 Named skills (requested vs present)

| Skill slug (requested) | Status | Canonical path / note |
|------------------------|--------|------------------------|
| `sim-video-protocol` | **[PENDIENTE]** as `skills/*/SKILL.md` | Referenced by name in `docs/datalab/novatio-vitrina/NV-2-oss-product-sim-repos/NV-2-oss-repos.md` on branch `cursor/nv-2-oss-product-sim-repos-982c` (not on `main`). Strategy doc: `docs/datalab/sim-video-strategy.md` on branch `cursor/datalab-sim-video-strategy-4c92` (`tools/datalab-engine-scene/README.md` links it). |
| `datalab-build-protocol` | **[PENDIENTE]** | No file or stub under `skills/` or `.cursor/skills/` on `origin/main` (repo search). |
| `living-lab-protocol` | **[PENDIENTE]** | No skill file; “living lab” appears in decks/ops copy only (e.g. `decks/datalab-free-twin/README.md`, `ops/nightly-runs-process.md` sub-products `living-lab`). |
| `reveal-deck-hands` | **Absent** (use neighbors) | `skills/reveal-deck-build/SKILL.md` — reveal deck Hands playbook; `skills/deck-review-hands/SKILL.md` — pitch deck review lane (not sim/video). |
| `cleantechhub-brand` | **Present** | `skills/cleantechhub-brand/SKILL.md` — CTH Green palette (`#2D6A4F`, etc.); Datalab-specific hex lives in `brand/datalab-logo-2026-11/README.md`. |

**Related skills on `main`**

| Path | One-line fit for KUO SIGR |
|------|-------------------------|
| `skills/blender-headless-video/SKILL.md` | CPU VPS `blender -b` + bpy for turntable/product hero loops; points to pilot `tools/blender-twin/` **[PENDIENTE on `main`]** |
| `skills/blender-headless-video/scripts/render_template.py` | One-frame EEVEE smoke + CTH linear color helpers for headless renders |
| `skills/diagram-design/SKILL.md` + `skills/diagram-design/references/animation.md` | HTML+SVG motion (`reveal`/`step`/`loop`); useful for 2D classification UI storyboards, not GLTF bin |
| `skills/oss-stills/SKILL.md` | ComfyUI/Flux stills on GPU host — **not** default for product sim video (`tools/datalab-engine-scene/README.md` Lane A CPU) |
| `skills/live-artifact-build/SKILL.md` | Persistent sidebar HTML dashboards — pattern for internal sandbox QA pages |
| `skills/harness/SKILL.md` | Ticket/Hands gates; Datalab night sub-products include `sandbox`, `living-lab`, `vitrina` per `ops/nightly-runs-process.md` |

### 1.2 `tools/` — render and capture (primary reuse for KUO video)

| Path | What it does | Fit for SIGR bin |
|------|----------------|------------------|
| `tools/twin-render/README.md` | **Playwright** PNG sequence + **ffmpeg** H.264/WebM; SwiftShader GL flags; shot JSON with `setup`, `tracks`, `frame_apply.js`, MapLibre idle wait | **Primary capture path** once a static URL hosts the bin sandbox (same contract as territorial twins) |
| `tools/twin-render/render.mjs` | Implements capture; imports `lib/ffmpeg.js`, bolivar/mompox polish modules | New shot JSON e.g. `shots/kuo-sigr-sandbox.json` mirroring `tools/twin-render/shots/mompox-gemelo-3d.json` |
| `tools/twin-render/shots/bolivar-gemelo-aire.json` | Live MapLibre twin URL, `capture_map.hook_maplibre`, orbit keyframes | Pattern for **SPA hooks** (`window.__cthTwinMap`) — bin page would expose `window.__kuoSigCtl` similarly |
| `tools/twin-render/shots/mompox-gemelo-3d.json` | Flood twin walkthrough; `window.__mompoxMapCtl` | Pattern for **slider-driven** sim (`#flood-slider` in twin-render docs) |
| `tools/datalab-engine-scene/README.md` | CPU **headless Chromium** territory orbit renders (1080p30, illustrative caption) | Map/plume/flood **territory** sims — not object-level bin; reuse **ffmpeg** + SwiftShader discipline |
| `tools/datalab-engine-scene/scenes/three-engine.html` | **three.js** (CDN import map) extruded footprints + water plane; Datalab caption bar `#0C498A` | Closest **in-repo Three.js** sample for object-scale scene graph (parametric meshes, not GLTF) |
| `tools/datalab-engine-scene/render-v2.mjs` | 30 s / 1920×1080 shot driver | Template for fixed-duration 1080p master if bin scene is static HTML under `scenes/` |
| `tools/datalab-ai-motion/README.md` | CPU depth parallax + optional RIFE from **poster** still | **Fallback** if only KUO raster MVP exists — not true CAD mechanics |
| `tools/datalab-video-template/` | **[PENDIENTE merge]** on `origin/cursor/datalab-video-template-8476` — **Remotion** compositor (`src/DatalabSimVideo.tsx`, `src/colors.ts` with `#0C498A`, `#B2EEFA`) | Post-brand 1080×1080 `Square` comp after `twin-render` pass; ties to `docs/datalab/sim-video-strategy.md` Strategy 2 |
| `tools/reveal/theme/fonts/open-sans-latin-*.woff2` | Self-hosted Open Sans for decks | Reuse paths for sandbox HTML (avoid Google Fonts CDN if ticket requires self-host) |
| `brand/datalab-logo-2026-11/scripts/fonts/OpenSans-*.ttf` | Open Sans TTF for logo render script | Font source for branded sim overlays |
| `brand/datalab-logo-2026-11/README.md` | Datalab hex tokens including `#0C498A`, `#B2EEFA`, `#9DC384`, `#669348`, `#69B5FA` | **Canonical palette** for KUO rebuild |

**Money-shot / 2026-12-01 pipeline (territorial, reusable patterns)**

| Path | What it does | Bin relevance |
|------|----------------|---------------|
| `docs/datalab/sim-video-strategy.md` | Branch `cursor/datalab-sim-video-strategy-4c92` — Strategies 1–3, 5; names **`tools/twin-render`** as baseline; Remotion/ffmpeg post | **Process SoT** for labeled illustrative sim video |
| `decks/cth-estrategia-2027/index.html` + `assets/baviera-plume-orbit.mp4` / `mompox-flood-orbit.mp4` | Shipped Living Lab **money-shot** loops in deck | Proof outputs of twin-render + engine-scene; not product-level |
| `decks/cth-estrategia-2027/assets/estrategia-skin.css` | Video showcase styling (posters, no autoplay in PDF) | CSS patterns for embedding 1080p loop in decks |
| `tools/twin-render/README.md` | Documents **money-shot** replacement for realtime screen record | Same pipeline for bin sandbox URL |

### 1.3 Scaffolding inventory (Three.js / R3F / Blender / Playwright / ffmpeg / Remotion / MuJoCo)

| Technology | In `cth-plugin` on `main`? | Evidence |
|------------|----------------------------|----------|
| **three.js** | Yes (vanilla) | `tools/datalab-engine-scene/scenes/three-engine.html` |
| **react-three-fiber** | **No** in-repo | Recommended in NV-2 doc on branch `cursor/nv-2-oss-product-sim-repos-982c` only |
| **Blender headless** | Skill + smoke script only | `skills/blender-headless-video/SKILL.md`; `tools/blender-twin/` cited but **not on `main`** |
| **Playwright** | Yes | `tools/twin-render/package.json`, `decks/datalab-free-twin/tools/capture-review.mjs` |
| **ffmpeg** | Yes | `tools/twin-render/lib/ffmpeg.mjs`, `tools/datalab-engine-scene/lib/ffmpeg.mjs` |
| **Remotion** | **Branch only** | `origin/cursor/datalab-video-template-8476` |
| **MuJoCo** | **No** | No matches in repository |
| **GLTF/loaders** | **No** | No `gltf` / GLTFLoader references on `main` |

### 1.4 VPS / queue / deploy scripts

| Path | What it does | Bin relevance |
|------|----------------|---------------|
| `decks/datalab-free-twin/tools/deploy-vps-twins.sh` | `rsync` territory twins to `/opt/sites/datalab/twins` | Deploy pattern for **static** sim hosts; Product Sandbox likely under `app/` in `cth-datalab` instead |
| `ops/nightly-runs-process.md` | Run-file queue protocol; references VPS `/opt/claude-files/Ops/runs-input/queue-*.md` | **Ops queue** for Hands runs — not a render farm API in git |
| `skills/blender-headless-video/SKILL.md` §2 | Documents **`blender -b`** on OVH CPU VPS | Optional path B for mechanical turntable |

No in-repo **render-queue** worker script was found (grep `render-queue` / `render.queue` under `ops/` and `tools/`).

### 1.5 Prior Datalab / product sim builds (reuse for **object-level** sim)

| Build | Path(s) | Map vs object | Reuse for KUO bin |
|-------|---------|---------------|-------------------|
| **Bolívar Baviera air twin** | `tools/twin-render/shots/bolivar-gemelo-aire.json`; plume styling in `tools/datalab-engine-scene/scenes/baviera-v2.html` | Map plume (Gaussian heatmap) | **Shot JSON + frame_apply** patterns only |
| **Mompox flood twin** | `decks/datalab-free-twin/territories/mompox/gemelo-3d/js/site-map.js`, `js/twin.js`; `tools/twin-render/shots/mompox-gemelo-3d.json` | MapLibre 3D extrusion + flood slider | **Slider + `window.__*Ctl` hook** for capture; geometry is geo, not product |
| **AGV / CILOG plume prep** | `decks/dhl-datalab-2026-11-26/` (`preview.html`, `build_agv_metrics.py`) | Tabular/metrics meeting layer, not 3D plume sim in this tree | Brand Open Sans + Datalab meeting HTML — **not** 3D reuse |
| **MANIFEST (decks)** | `decks/nexus-co2/build.sh`, `data/co2.json` (`decksInManifest`) | Nexus CO₂ **deck** manifest, not 3D | Data-manifest pattern for showcase metadata only |
| **SEOS solar** | `decks/nexus-co2/data/co2.json` (startup row `seos-energy`) | Nexus narrative data | No sim code |
| **MubOn chargers** | `cth-datalab` `app/app/js/vitrina-mubon-highlight.js`, `data/vitrina-staging/mubon/` (GitHub tree); `decks/zidi-meg-2026-12-01/assets/deck-interactive.js` | Vitrina highlight + interactive deck metrics | **Vitrina + slider UX** vocabulary; not 3D charger sim in `cth-plugin` |
| **datalab-free-twin wedge** | `decks/datalab-free-twin/README.md`, `schema/territory.schema.json` | Territory browser twins | Config/capture layer — wrong domain for bin, but `shared/js/capture-layer.js` for lead gate if sandbox is public pilot |

---

## 2. NV-2 OSS stack (`docs/datalab/novatio-vitrina/.../NV-2-oss-repos.md`)

**Source:** `origin/cursor/nv-2-oss-product-sim-repos-982c:docs/datalab/novatio-vitrina/NV-2-oss-product-sim-repos/NV-2-oss-repos.md` (not merged to `main` at inventory time).

**Mechanical bin / CV classification MVP — applicability**

| NV-2 recommendation | Applies to SIGR bin? | Why |
|-----------------------|----------------------|-----|
| **PyADM1ODE** / QSDsan | **No** | Anaerobic digestion ODE models — wrong physics for waste sorting / CV label |
| **xyflow** (React Flow) | **Partial** | 2D flow: camera → classifier → compartment routing; good for **panel + sim-video** overlays, not the 3D bottle drop |
| **react-three-fiber** + **drei** | **Yes (sandbox)** | Low-poly bin, bottle, compartment doors; animates under SwiftShader like NV-2 claims |
| **maplibre-gl-js** | **Optional** | Only if KUO story needs **site/map** context; bin MVP is object-centric |
| **Playwright + `tools/twin-render`** | **Yes (video)** | Default CPU capture for looping 1080p once sandbox URL exists |
| **Remotion** (`tools/datalab-video-template` branch) | **Yes (post)** | Illustrative label, logo, 1080×1080 square export after capture |
| **Manim / GPU diffusion** | **No** (default) | NV-2 rejects as primary; `tools/datalab-ai-motion` is poster-only fallback |

---

## 3. `cth-datalab` (private export) — vitrina / sandbox

**Repo:** `gideonblaauw-creator/cth-datalab` (private). **README:** readable via GitHub API — `app/` static SPA, `api/` FastAPI, `showcase-api/`, `pipeline/`.

| Path (in GitHub `main` tree) | What it does | KUO fit |
|------------------------------|--------------|---------|
| `app/app/js/vitrina.js` | Public **Vitrina** SPA module: corporates ↔ startups match, API catalog, example-data chips | **Startup card** pattern; loads datasets with `owner_kind === "startup"` — extension point for KUO record |
| `app/app/js/vitrina-mubon-highlight.js` | MubOn-specific vitrina slot | Reference for **single-product** vitrina embed |
| `data/vitrina-staging/mubon/showcase-index-record.json` | Staged showcase index example | JSON shape for new startup sim entry |
| `api/contract/sandboxing-v0.1.md` | Sandboxing / living-lab contract copy | Governance for Product Sandbox enquiry |
| `docs/launch/sandbox-enquiry-contract.md` | Sandbox enquiry launch doc | HITL / consent pattern |

**[PENDIENTE] — not found in `cth-datalab` `main` tree**

- `js/innovacion-vitrina.js` — **no path** in repository tree (2026-12-14 API tree listing).
- `data/startups/kuo.json` — **no path** in tree; **no** `kuo` code search hits in `cth-datalab`.

**Access note:** `git clone` from Cloud Agent VM returned “Repository not found”; metadata and `README.md` / `vitrina.js` were read via authenticated GitHub API. Full local tree inventory may require `RequestAccess` / VM git credentials.

---

## 4. Gaps for KUO SIGR rebuild

| Gap | Impact | Mitigation |
|-----|--------|------------|
| **No SIGR / KUO 3D model in git** | Cannot match MVP CAD fidelity | **[PENDIENTE]** KUO hi-res CAD + written permission; interim **parametric** bin in R3F/Three (`tools/datalab-engine-scene/scenes/three-engine.html` style) |
| **No GLTF pipeline** | No loader assets or Draco pipeline in `cth-plugin` | Add `GLTFLoader` + asset folder in sandbox app (likely `cth-datalab` or new `decks/` lane A page) |
| **No physics engine** | Bottle drop may be keyframed only | Keyframed animation + twin-render; or Blender bpy path B — **MuJoCo not present** |
| **No merged `sim-video-protocol` skill** | Hands must follow branch docs | Use `docs/datalab/sim-video-strategy.md` + NV-2 until skill lands on `main` |
| **No `datalab-build-protocol` / `living-lab-protocol` skills** | Ticket routing unclear | `skills/harness/SKILL.md` + desk tickets |
| **`tools/datalab-video-template` not on `main`** | Remotion post step is branch-only | Merge PR or cherry-pick for branded square loop |
| **`cth-datalab` KUO vitrina data** | No `kuo.json` in export | Desk/API dataset + vitrina catalog row after consent |
| **Original 900×900 silent MVP** | Source clip not in `cth-plugin` | **[PENDIENTE]** Datathon asset path on VPS Archive `/opt/claude-files` |

---

## 5. Recommended rebuild paths (ranked)

### Option A — **R3F/Three parametric bin + `tools/twin-render` → 1080p loop** (recommended)

- **Build:** Static or SPA page (Lane A: `decks/` or `cth-datalab` `app/`) with **react-three-fiber** or extend `tools/datalab-engine-scene/scenes/three-engine.html` pattern; Datalab palette from `brand/datalab-logo-2026-11/README.md`; Open Sans from `tools/reveal/theme/fonts/` or `brand/datalab-logo-2026-11/scripts/fonts/`.
- **Capture:** `tools/twin-render/render.mjs` + new shot JSON (viewport **1920×1080** or **1080×1080**, `duration_s` ~23, loop-friendly `tracks`); SwiftShader flags in `tools/twin-render/render.mjs`.
- **Post (optional):** `tools/datalab-video-template` Remotion `Square` comp (`origin/cursor/datalab-video-template-8476`) for illustrative strip + logo per `docs/datalab/sim-video-strategy.md`.
- **CPU-only:** Yes (documented in `tools/twin-render/README.md`, `tools/datalab-engine-scene/README.md`).
- **Est. Hands runs:** **3–5** — (1) sandbox HTML/JS scaffold; (2) shot JSON + capture QA; (3) optional Remotion merge; (4) checker pass; (5) vitrina JSON stub in `cth-datalab` **[PENDIENTE access]**.
- **Cites:** `tools/twin-render/README.md`, `tools/datalab-engine-scene/scenes/three-engine.html`, NV-2 row R3F+xyflow on branch `cursor/nv-2-oss-product-sim-repos-982c`.

### Option B — **Blender headless turntable on VPS (CPU EEVEE)**

- **Build:** `.blend` from KUO CAD when **[PENDIENTE]**; render via `skills/blender-headless-video/SKILL.md` + `skills/blender-headless-video/scripts/render_template.py`; ffmpeg encode per skill §2.
- **Reuse:** Mompox pilot patterns cited in skill (`cursor/blender-mompox-pilot`, `tools/blender-twin/` **[PENDIENTE on main]**).
- **CPU-only:** Yes (EEVEE first in skill).
- **Est. Hands runs:** **4–6** — modeling script, render script, palette materials, checker, no interactive sandbox unless separate Hands job.
- **Cites:** `skills/blender-headless-video/SKILL.md`, `skills/blender-headless-video/scripts/render_template.py`.

### Option C — **Re-cut / upscale original MVP + Remotion brand wrap**

- **Build:** ffmpeg loop + scale/pad to 1080×1080; brand overlay via `tools/datalab-video-template` or ffmpeg filters per `docs/datalab/sim-video-strategy.md` Strategy 2.
- **Fallback motion:** `tools/datalab-ai-motion/README.md` if only a poster frame exists.
- **CPU-only:** Yes.
- **Est. Hands runs:** **1–2** if source file is available; **0** if source remains **[PENDIENTE]**.
- **Risk:** Does not produce interactive Product Sandbox; lowest fidelity to “rebuild.”
- **Cites:** `docs/datalab/sim-video-strategy.md` (branch `cursor/datalab-sim-video-strategy-4c92`), `tools/datalab-ai-motion/README.md`.

---

## 6. Sources (file paths)

All paths relative to **`gideonblaauw-creator/cth-plugin`** unless noted.

- `brand/datalab-logo-2026-11/README.md`
- `decks/cth-estrategia-2027/index.html`, `decks/cth-estrategia-2027/SOURCES.md`, `decks/cth-estrategia-2027/assets/estrategia-skin.css`
- `decks/datalab-free-twin/README.md`, `decks/datalab-free-twin/territories/mompox/gemelo-3d/js/site-map.js`, `decks/datalab-free-twin/tools/capture-review.mjs`, `decks/datalab-free-twin/tools/deploy-vps-twins.sh`
- `decks/dhl-datalab-2026-11-26/preview.html`, `decks/dhl-datalab-2026-11-26/SOURCES.md`
- `decks/nexus-co2/data/co2.json`, `decks/nexus-co2/build.sh`
- `decks/zidi-meg-2026-12-01/assets/deck-interactive.js`
- `docs/datalab/sim-video-strategy.md` (branch `cursor/datalab-sim-video-strategy-4c92`)
- `docs/datalab/novatio-vitrina/NV-2-oss-product-sim-repos/NV-2-oss-repos.md` (branch `cursor/nv-2-oss-product-sim-repos-982c`)
- `ops/nightly-runs-process.md`, `ops/standards/RUN-FILE-SCHEMA.json`
- `skills/blender-headless-video/SKILL.md`, `skills/cleantechhub-brand/SKILL.md`, `skills/deck-review-hands/SKILL.md`, `skills/reveal-deck-build/SKILL.md`
- `tools/datalab-ai-motion/README.md`, `tools/datalab-engine-scene/README.md`, `tools/datalab-engine-scene/scenes/three-engine.html`
- `tools/twin-render/README.md`, `tools/twin-render/render.mjs`, `tools/twin-render/shots/bolivar-gemelo-aire.json`, `tools/twin-render/shots/mompox-gemelo-3d.json`
- `tools/datalab-video-template/README.md` (branch `cursor/datalab-video-template-8476`)
- **`gideonblaauw-creator/cth-datalab`:** `README.md`, `app/app/js/vitrina.js` (API)

---

**Awaiting Gideon's approval** for any public vitrina entry, external clip, or VPS deploy.