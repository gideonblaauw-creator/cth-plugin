# NV-2 — Open-source product-simulation repos for Novatio Vitrina & Datalab

**Run:** NV-2 (Datalab desk · Research · doc-only)  
**Depends on:** NV-1 (X desk scan — no biodigester-specific interactive sims; adjacent WWTP 3D + ADM1 prior-art leads)  
**Audience:** Internal (NV-3 draft input, DL-19 product-sim engine)  
**Verification:** Every GitHub repo below was checked live via GitHub API on **2026-12-10** (stars, license field, latest commit on default branch).

## Executive summary

For a **labeled example twin** (`Datos de ejemplo`) until **DL-18.2** Novatio SCADA/plant specs arrive, the best OSS fit is a **three-layer stack**: a **Python ADM1-class process model** to drive credible time series, a **browser-native flow + light 3D layer** for Vitrina interaction and Playwright capture, and the **existing Datalab CPU-only Playwright + ffmpeg path** (`tools/twin-render`) for sim-video — not a GPU render farm.

NV-1 showed almost no public biodigester product sims; adjacent value comes from **ADM1 implementations**, **QSDsan** (biogas-capable sanitation flows), **React Flow / R3F** industrial UI patterns, and **WWTP 3D teaching twins** that include anaerobic steps.

**Recommended MVP for NV-3 (2–3 repos + in-repo render):**

| Layer | Repo | Why it wins for Novatio MVP |
|-------|------|------------------------------|
| Process / digital-twin physics | [dgaida/PyADM1ODE](https://github.com/dgaida/PyADM1ODE) | MIT, active (Dec 2026), agricultural/biogas ADM1 ODE framework; small surface to wrap for example CH₄/HRT sliders without MATLAB. **Alternative:** [QSD-Group/QSDsan](https://github.com/QSD-Group/QSDsan) if we need multi-unit flows + LCA hooks (UIUC-NCSA license; heavier). |
| Browser sim (Vitrina + headless) | [xyflow/xyflow](https://github.com/xyflow/xyflow) + [pmndrs/react-three-fiber](https://github.com/pmndrs/react-three-fiber) | MIT stack, huge adoption, 2D PFD + optional 3D digester scene; animates cleanly under SwiftShader/Playwright on CPU Linux. Map context already proven with [maplibre/maplibre-gl-js](https://github.com/maplibre/maplibre-gl-js) in `twin-render`. |
| Sim-video render | [microsoft/playwright](https://github.com/microsoft/playwright) + **`tools/twin-render`** (CleantechHUB) | Production path on VPS: PNG frames + ffmpeg loop. Beats Remotion/Manim for **deterministic CPU-only** walks matching `money-shot-2026-12-01` / `sim-video-protocol`. |

**License clearance (MVP):** MIT (PyADM1ODE, xyflow, R3F) + Apache-2.0 (Playwright) + BSD-3-Clause-style (MapLibre). Flag **GPL-2** if we import [sashahafner/biogas](https://github.com/sashahafner/biogas) R code; **Remotion** has company-size license constraints; **QSDsan** is UIUC-NCSA (permissive but verify attribution).

---

## Bucket 1 — Biogas / anaerobic digestion process & digital-twin models

Ranked by fit for **example-twin** physics + future DL-18.2 calibration (not star count alone).

| Rank | Repo | URL | License (SPDX) | Stars (2026-12-10) | Last commit | Language | CPU VPS / static Vitrina | NV-3 / DL-19 fit |
|------|------|-----|----------------|---------------------|-------------|----------|---------------------------|------------------|
| 1 | **QSDsan** | https://github.com/QSD-Group/QSDsan | UIUC-NCSA (see `LICENSE.txt`) | 55 | 2026-12-10 | Python | **Yes** (batch sim); **Partial** (no built-in web twin) | Gold-standard QSD flows incl. AD/biogas units; powers [adm1-mcp](https://github.com/puran-water/adm1-mcp). Best when DL-19 needs multi-process sanitation + recovery, not only a single digester. |
| 2 | **PyADM1ODE** | https://github.com/dgaida/PyADM1ODE | MIT | 6 | 2026-12-08 | Python | **Yes** | **Top pick for NV-3 MVP:** full ADM1 ODE, docs site, MIT — export JSON time series for Vitrina charts without R/MATLAB. |
| 3 | **ADM1** (Weinrich) | https://github.com/soerenweinrich/ADM1 | MIT | 26 | 2021-04-15 | MATLAB | **Partial** (needs MATLAB/Octave) | Reference ADM1 simplifications; tie-in to biogas R ecosystem; stale but cited in BMP literature. |
| 4 | **jADM1_BSM** | https://github.com/liampetti/jADM1_BSM | Apache-2.0 | 11 | 2017-03-28 | Java | **Yes** (JVM batch) | BSM-validated ADM1; useful if DL-19 standardizes on JVM unit models (unlikely for Vitrina MVP). |
| 5 | **adm1-mcp** | https://github.com/puran-water/adm1-mcp | MIT | 2 | 2026-11-07 | Python | **Yes** | Agent/MCP wrapper over QSDsan ADM1 — pattern for Desk-side what-if, not Vitrina UI. |
| 6 | **AI4AD-ADM1-Workshop** | https://github.com/benmola/AI4AD-ADM1-Workshop | MIT | 4 | 2025-09-18 | Jupyter Notebook | **Yes** | Teaching-oriented Python ADM1; good NV-3 notebook parity for Gideon review. |
| 7 | **Stellenbosch ADM1** | https://github.com/Stellenbosch-University-Process-Eng/Anaerobic-Digestion-Model-No.1-ADM1- | MIT | 6 | 2023-11-17 | MATLAB | **Partial** | Clean IWA ADM1 MATLAB baseline for validation reports. |
| 8 | **biogas** (Hafner) | https://github.com/sashahafner/biogas | GPL-2 (per `DESCRIPTION`) | 17 | 2026-03-17 | R | **Yes** (batch) | BMP/yield **empirical** models — complements ADM1 for `Datos de ejemplo` if we avoid GPL in shipped JS (call R as offline batch only). |
| 9 | **JMTK-ADM1** | https://github.com/PSORLab/JMTK-ADM1 | MIT | 4 | 2022-08-03 | Julia | **Yes** | Julia MTK ADM1 for research lane; skip for NV-3 unless DL-19 picks Julia. |

**Not listed as OSS rows (verified absent on GitHub 2026-12-10):** UF/IFAS Extension **Biogas Calculator** (web tool from DL-18.1 leads — no matching public repo found; see `[PENDIENTE]`).

---

## Bucket 2 — Interactive in-browser 2D/3D industrial / process sim engines

Engines that can run on a **static Vitrina page** and survive **headless Chromium + SwiftShader** for `sim-video-protocol`.

| Rank | Repo | URL | License | Stars (2026-12-10) | Last commit | Language | CPU VPS / static Vitrina | NV-3 / DL-19 fit |
|------|------|-----|---------|---------------------|-------------|----------|---------------------------|------------------|
| 1 | **xyflow** (React Flow) | https://github.com/xyflow/xyflow | MIT | 39,350 | 2026-12-10 | TypeScript | **Yes** / **Yes** | **Primary PFD:** animated mass/energy nodes, provenance chips, bilingual labels; trivial to keyframe via `eval` tracks in `twin-render`. |
| 2 | **react-three-fiber** | https://github.com/pmndrs/react-three-fiber | MIT | 34,265 | 2026-12-03 | TypeScript | **Partial** / **Yes** | Digester vessel / gas holder 3D; use low-poly + SwiftShader flags like existing twins. |
| 3 | **drei** | https://github.com/pmndrs/drei | MIT | 10,252 | 2026-12-03 | JavaScript | **Partial** / **Yes** | Orbit controls, HTML overlays, instancing — faster Novatio scene than raw Three.js. |
| 4 | **maplibre-gl-js** | https://github.com/maplibre/maplibre-gl-js | BSD-3-Clause (see `LICENSE.txt`) | 12,290 | 2026-12-10 | TypeScript | **Yes** / **Yes** | Site context + extrusion; **already integrated** in Datalab twins and `twin-render` shots. |
| 5 | **deck.gl** | https://github.com/visgl/deck.gl | MIT | 14,880 | 2026-12-10 | TypeScript | **Partial** / **Yes** | Flow arrows / heatmaps on map; optional if Novatio needs geo-scale flows. |
| 6 | **three.js** | https://github.com/mrdoob/three.js | MIT | 120,829 | 2026-12-10 | JavaScript | **Partial** / **Yes** | Under R3F; reference for WWTP-style scenes (see adjacent repo below). |
| 7 | **water-treatment-plant-simulation** | https://github.com/Inhaus-Developer-Team/water-treatment-plant-simulation | MIT | 0 | 2026-10-23 | HTML | **Partial** / **Yes** | **NV-1 adjacent:** in-browser WWTP digital twin incl. biogas step — UX reference, not Novatio physics. |

**d3** ([d3/d3](https://github.com/d3/d3), ISC, 114,115★) remains the fallback for **sparkline KPIs** (CH₄, pH, HRT) if we skip full PFD in v0.

---

## Bucket 3 — Programmatic CPU-only sim-video & animation pipelines

Evaluated against **CPU-only OVH VPS** and Datalab **`tools/twin-render`** (Playwright PNG + ffmpeg).

| Rank | Repo | URL | License | Stars (2026-12-10) | Last commit | Language | CPU-only VPS | NV-3 / DL-19 fit |
|------|------|-----|---------|---------------------|-------------|----------|--------------|------------------|
| 1 | **Playwright + ffmpeg** (`twin-render`) | https://github.com/microsoft/playwright | Apache-2.0 | 102,283 | 2026-12-10 | TypeScript | **Yes** | **Default DL-19 / sim-video:** frame-accurate capture of real Vitrina URL; SwiftShader; looping cut. **In-repo:** `tools/twin-render/`. |
| 2 | **Remotion** | https://github.com/remotion-dev/remotion | Custom (see `LICENSE.md`; company license rules) | 78,831 | 2026-12-10 | TypeScript | **Partial** (Chromium render, CPU OK) | Strong for **synthetic** motion graphics; second choice vs capturing live twin — license review for CTH Foundation headcount. |
| 3 | **Motion Canvas** | https://github.com/motion-canvas/motion-canvas | MIT | 20,878 | 2026-07-02 | TypeScript | **Partial** (editor-led; headless export evolving) | Good explainer inserts (ADM1 cartoon); not replacement for interactive twin capture. |
| 4 | **Manim Community** | https://github.com/ManimCommunity/manim | MIT | 43,838 | 2026-11-30 | Python | **Partial** (Cairo CPU; slow on VPS) | Science motion for education slides; avoid for looping Vitrina hero unless offline batch acceptable. |
| 5 | **MapLibre headless capture** | https://github.com/maplibre/maplibre-gl-js | BSD-3-Clause | (same as bucket 2) | 2026-12-10 | TypeScript | **Yes** | Used indirectly via `twin-render` `capture_map.hook_maplibre` — keep for site money-shots. |

**Rejected for default pipeline (still useful references):** pure **screen recording** (slow under SwiftShader per `twin-render` README); **GPU-only** game engines; **AGPL** web calculators (e.g. [kamal-bharadwaj/biogas-yield-calculator](https://github.com/kamal-bharadwaj/biogas-yield-calculator), AGPL-3.0) for embedded Vitrina without compliance review.

---

## `[PENDIENTE]`

| Item | Notes |
|------|--------|
| **DL-18.2** | Novatio operational plant / SCADA bounded dataset + consent — required before calibrated twin (non-example). |
| **UF/IFAS Biogas Calculator** | Referenced in DL-18.1; **no public GitHub repo verified** 2026-12-10 — confirm URL/source or treat as external web tool only. |
| **IEA Bioenergy Task 37** | Guidance docs (not a single OSS sim repo) — cite in NV-3 provenance, not as engine. |
| **License sign-off** | QSDsan UIUC-NCSA, Remotion company tier, any GPL/R toolchain — legal review before public Vitrina embed. |
| **NV-3 build** | Out of scope for NV-2; stack above is recommendation only. |

---

## SOURCES

All accessed **2026-12-10**.

| # | URL | Use |
|---|-----|-----|
| 1 | https://github.com/QSD-Group/QSDsan | Bucket 1 metadata, license file |
| 2 | https://github.com/dgaida/PyADM1ODE | Bucket 1 metadata |
| 3 | https://github.com/soerenweinrich/ADM1 | Bucket 1 metadata |
| 4 | https://github.com/liampetti/jADM1_BSM | Bucket 1 metadata |
| 5 | https://github.com/puran-water/adm1-mcp | Bucket 1 metadata |
| 6 | https://github.com/benmola/AI4AD-ADM1-Workshop | Bucket 1 metadata |
| 7 | https://github.com/Stellenbosch-University-Process-Eng/Anaerobic-Digestion-Model-No.1-ADM1- | Bucket 1 metadata |
| 8 | https://github.com/sashahafner/biogas | Bucket 1 metadata, GPL in DESCRIPTION |
| 9 | https://github.com/PSORLab/JMTK-ADM1 | Bucket 1 metadata |
| 10 | https://github.com/xyflow/xyflow | Bucket 2 metadata |
| 11 | https://github.com/pmndrs/react-three-fiber | Bucket 2 metadata |
| 12 | https://github.com/pmndrs/drei | Bucket 2 metadata |
| 13 | https://github.com/maplibre/maplibre-gl-js | Bucket 2–3 metadata, LICENSE.txt |
| 14 | https://github.com/visgl/deck.gl | Bucket 2 metadata |
| 15 | https://github.com/mrdoob/three.js | Bucket 2 metadata |
| 16 | https://github.com/d3/d3 | Bucket 2 reference |
| 17 | https://github.com/Inhaus-Developer-Team/water-treatment-plant-simulation | Bucket 2 adjacent WWTP twin |
| 18 | https://github.com/microsoft/playwright | Bucket 3 metadata |
| 19 | https://github.com/remotion-dev/remotion | Bucket 3 metadata, LICENSE.md |
| 20 | https://github.com/motion-canvas/motion-canvas | Bucket 3 metadata |
| 21 | https://github.com/ManimCommunity/manim | Bucket 3 metadata |
| 22 | https://api.github.com/repos/{owner}/{repo}/commits?per_page=1 | Last-commit dates (21 repos) |
| 23 | `tools/twin-render/README.md` (CleantechHUB cth-plugin) | CPU-only sim-video protocol baseline |

---

**Repo count in ranked tables:** 21 verified OSS repositories (+ CleantechHUB `twin-render` cited as internal pattern).  
**Awaiting Gideon's approval** — internal research only; no public-voice publish from this run.