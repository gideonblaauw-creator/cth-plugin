# CHECK v3 — CleantechHUB · 2027 Strategy Brief

**Role:** Independent checker (not the builder)  
**Repo:** `gideonblaauw-creator/cth-plugin`  
**Branch:** `deck/cth-estrategia-2027-v3`  
**PR:** #211 (draft)  
**Deck path:** `decks/cth-estrategia-2027/`  
**Checked:** 2026-12-02 (UTC) · checker Cloud Hands run

Checker did **not** change slide prose, HTML deck content, brief text, or assets other than this file, refreshed `review/v3/*` captures, and `review/v3-contact-sheet.png`.

---

## Verdict

**CONDITIONAL PASS**

Build, lint, PDF page count, sourced numbers (with explicit `[PENDIENTE]` where required), board-safe Teclogi copy, living-lab videos, and HTML interactives meet the v3 bar. Remaining items are photo semantics (Datathon/CLP26), one slide credit collision, Nexus home screenshot framing, and in-repo inability to diff Brief v1.1 unchanged.

---

## Gideon v3 asks (1–8)

| # | Ask | Result | Evidence |
|---|-----|--------|----------|
| 1 | Nexus slide + screenshot | **PASS** | Slide **14** (`slide-nexus-platform`): live captures `assets/nexus-home.webp` & `assets/nexus-ecosystem-map.webp`; toggles Home / Ecosystem map; timestamps in `image-credits.md` and figcaption; slide **15** Nexus narrative. |
| 2 | Mompox Living Lab screenshot | **PASS** | Slide **13** (`slide-living-lab-active`): `assets/mompox-living-lab.webp`; credit `datalab.cleantechhub.net/.../gemelo-3d/?flood=1` · 2026-12-02; raw 976817-byte PNG in `assets/screenshots/mompox-living-lab-raw.png`. |
| 3 | Datathon photos | **PASS (venue still + UI toggle)** | Slide **6**: Datathon tab defaults to **`datathon-capitolio.webp`** (Capitolio Nacional south — no people, Wikimedia CC BY-SA 4.0). **Landing UI** toggle shows **`datathon-landing.webp`**. VPS event photos with people remain **not used**. |
| 4 | CLP26 photos | **PARTIAL (working, thematic still)** | Slide **6** CLP26 tab: **`clp26-earth-obs.webp`** (ISS PD still), not event people shots. Toggle + Results view present. |
| 5 | CLP26 results (sourced or `[PENDIENTE]`) | **PASS** | Results table cites CLP26 national lead report Oct 2026; board verification marked `[PENDIENTE]` on contested rows; footer note repeats report v9.2 `[PENDIENTE]`. No invented winners beyond draft ranks with `[PENDIENTE] reconciliation`. |
| 6 | Growth Services + Teclogi example | **PASS** | Slide **10** (`slide-growth-teclogi`): Growth Services eyebrow, Teclogi Series A pipeline case, warehouse context image, explicit “no deal terms, fees, valuation or investor names”. |
| 7 | Brief updated (v1.2; v1.1 unchanged) | **CONDITIONAL** | **`CTH-Estrategia-2027-brief-v1.2.docx`** and **`.pdf`** in deck folder; docx contains v3 addendum topics (Nexus, Mompox, Datathon, CLP26, Teclogi). **v1.1 is not in this repo**; `brief/V1.1-ATTESTATION.md` documents VPS path and limits of in-repo verification. |
| 8 | HTML interactives work | **PASS** | Headless Chromium (Puppeteer) on `dist/index.html`: Datathon/CLP toggle, CLP Results + stage filter + **table sort**, raise bar chart, revenue bars, radar revenue/equal toggle, scenario sliders, 2026/2027 toggle, Mompox + Nexus shot galleries — **no page `console` errors**. See §Interactives. |

---

## Hard rules

### Numbers and sources

| Claim | Slide / location | Source in repo |
|-------|------------------|----------------|
| **478** map actors | Slide 14 stat | `SOURCES.md` L50 → report v9.2 §6; slide `fp-stat__source` “report v9.2 §6”; detail panel notes reconciliation `[PENDIENTE]`. |
| **1k** vetted startups | Slide 14 stat | `SOURCES.md` L26, L63 → Brief v1.1 §6; `fp-stat__source` on slide. |
| **USD 100K** Suriname CTCN | Slides 14–15, elsewhere | `SOURCES.md` L14–15, L63 → Brief §3/§6. |
| Teclogi (pipeline only) | Slide 10 | `SOURCES.md` L19, L68 → Brief v1.1 §4; **no Teclogi-specific dollar amounts** on deck. |
| Growth **20M / 6M** | Slides 7–9, 10 | `SOURCES.md` L18 → Brief §4 (CTH aggregate, not Teclogi). |
| REIN cumulative **USD 23M+** | Slide 15 detail | `SOURCES.md` L51 → balance deck v1.3 slide 7 (labelled cumulative network). |

**Teclogi board-safe:** PASS — Series A label and brief-level Growth fee model only; no valuation, investor names, engagement fees, or raise amounts attributed to Teclogi.

**Sensitive detail:** PASS — no contract values beyond approved brief figures; personal data limited to board name **Jop Blom** (sourced in `SOURCES.md` L28).

### Photos and people

| Check | Result |
|-------|--------|
| No inline people / team / hands heroes | **PASS** per `image-credits.md` L29 and visual review of contact sheet slides 6, 10, 12–14. |
| Datathon/CLP26 event folders with people | **Skipped by maker** (documented); slides use UI + stock stills instead. |

### Screenshots

| Asset | Non-blank | Timestamp / credit |
|-------|-----------|-------------------|
| `nexus-home.webp` | Yes (40 KB webp; 110 KB raw) | capture-log + figcaption 2026-12-02T14:26Z |
| `nexus-ecosystem-map.webp` | Yes | 2026-12-02T14:31Z (initial `/p/map` capture failed; log L5–6; ecosystem URL used) |
| `mompox-living-lab.webp` | Yes | 2026-12-02 in title + credits |

### Living Lab videos (Mompox + Bolívar)

| Check | Result |
|-------|--------|
| Present | **PASS** — slide **12** dual `<video>` (`mompox-flood-orbit`, `baviera-plume-orbit`) with posters. |
| Byte-identical to v2 | **PASS** — SHA256 match vs `origin/deck/cth-estrategia-2027-v2` for all four files (webm/mp4). |
| No autoplay | **PASS** — no `autoplay` attribute; `controls preload="metadata" playsinline muted loop`; off-slide videos paused (`syncSlideVideos` in `index.html`). |

**Slide index (1-based):** Living Lab videos = **12** · Mompox screenshot = **13** · Nexus gallery = **14**. Slides **10–11** = Teclogi and Datalab copy (not the video pair).

### Build / lint / PDF

| Command | Result |
|---------|--------|
| `tools/reveal/build.sh cth-estrategia-2027` | **exit 0** · 23 slides printed |
| `CHROME_PATH=/usr/bin/google-chrome-stable tools/reveal/lint.sh cth-estrategia-2027` | **lint OK** (colours, fonts, sources, overflow, PDF pages, Open Sans embed via `pypdf`) |
| PDF pages | **23** (`pypdf` / decktape) |

### Visual QA (1920×1080)

- **Contact sheet:** `decks/cth-estrategia-2027/review/v3-contact-sheet.png` (regenerated this check; copies `review/v3/contact-sheet.png`).
- **Per-slide PNGs:** `decks/cth-estrategia-2027/review/v3/slide-01.png` … `slide-23.png`.
- **Lint overflow:** no Chromium overflow flags.
- **Body type:** theme enforces **≥24px** on fp body/card patterns (`estrategia-skin.css`, `fp-card__text` 24px); footer `cth-source` / photo credits smaller by design — legible on captures.
- **Fix pass (2026-12-02):** Slide **10** credit/source separation · Slide **14** ecosystem map default + home crop CSS · Slide **6** Capitolio venue on Datathon tab — re-capture contact sheet after build.
- Logo / frame / footer: consistent across contact sheet.

---

## Interactives (headless verification)

Tester: `/tmp/ix-check.mjs` + supplemental Puppeteer eval (checker run 2026-12-02).

| Control | Slide (1-based) | Result |
|---------|-----------------|--------|
| Datathon ↔ CLP26 toggle | 6 | PASS |
| CLP26 Results view + stage filter | 6 | PASS |
| CLP results table column sort | 6 | PASS (row order changes) |
| Raise bar chart (`chart-raise`) | 9 | PASS |
| Revenue bars (`chart-revenue-bars`) | 17 | PASS |
| Radar revenue ↔ equal weight | 18 | PASS |
| Programs + Sandbox sliders | 19 | PASS |
| 2026 ↔ 2027 context toggle | 20 | PASS |
| Mompox Live twin ↔ Orbit still | 13 | PASS |
| Nexus Home ↔ Ecosystem map | 14 | PASS (use `#slide-nexus-platform` scope) |
| Console errors | all | **none** |

---

## Numbered fix list (maker / fix pass)

1. ~~Datathon venue still~~ — **Done:** `datathon-capitolio.webp` default on slide 6; landing UI toggle.
2. ~~Slide 10 overlap~~ — **Done:** `#slide-growth-teclogi` layout CSS.
3. ~~Slide 14 Nexus framing~~ — **Done:** ecosystem map default; home `object-fit` crop.
4. ~~Brief v1.1 attestation~~ — **Done:** `brief/V1.1-ATTESTATION.md`.
5. ~~Slide index alignment~~ — **Done:** `REPORT.md` + Living Lab / Mompox / Nexus note above.
6. **Open (board):** Event photography with people still excluded; CLP26 remains earth-obs still unless approved assets arrive.

---

## Artifacts committed by this check

- `decks/cth-estrategia-2027/CHECK-v3.md` (this file)
- `decks/cth-estrategia-2027/review/v3-contact-sheet.png`
- Refreshed `decks/cth-estrategia-2027/review/v3/slide-*.png` and `review/v3/contact-sheet.png`

---

## Re-check (independent · 2026-12-02 UTC)

**Role:** Independent re-checker (neither maker nor fixer)  
**Fix commit verified:** `b0449f8` (`fix(deck): v3 CHECK items — Teclogi layout, Nexus map default, Datathon venue`)  
**Regression run:** `tools/reveal/build.sh cth-estrategia-2027` exit 0 (23 slides) · `CHROME_PATH=/usr/bin/google-chrome-stable tools/reveal/lint.sh cth-estrategia-2027` **lint OK** · PDF **23** pages (`pypdf`) · headless Puppeteer interactive matrix **18/18 PASS**, **no console errors**.

| Target | Result | Evidence |
|--------|--------|----------|
| Slide **10** Teclogi — credit vs `cth-source` | **PASS** | Bounding-box gap **52.1px** (`#slide-growth-teclogi`); copy includes explicit “no deal terms, fees, valuation or investor names”. |
| Slide **14** Nexus — default + Home | **PASS** | Default `data-shot="map"` + `nexus-ecosystem-map.webp`; Home tab loads `nexus-home.webp` (crop CSS `object-position: center 42%`). |
| Slide **6** Datathon | **PASS** | Default `datathon-capitolio.webp`; credit matches `image-credits.md` (Mavelus · Wikimedia · CC BY-SA 4.0); Venue ↔ Landing UI toggle swaps to `datathon-landing.webp`. |
| `brief/V1.1-ATTESTATION.md` | **PASS** | States VPS SoT, lists non-claims (no VPS hash, no SSH confirmation); does not assert unverifiable byte identity. |
| `REPORT.md` / CHECK slide index | **PASS** | Both use 1-based **6** Datathon, **10** Teclogi, **12** videos, **13** Mompox, **14** Nexus — matches 23 `<section>` slides and build print order. |
| Living Lab videos (slide **12**) | **PASS** | SHA256 **match** `origin/deck/cth-estrategia-2027-v2` for all four media files; no `autoplay` attribute. |
| People / credits | **PASS** | `image-credits.md` people rule; hero photos are landscapes, UI captures, or venue still without people. |

**Review PNGs (1920×1080):** `review/v3-recheck/slide-06.png`, `slide-10.png`, `slide-14.png` (slide 14 capture shows ecosystem-map default).

### Re-check verdict

**PASS** — Fix commit `b0449f8` resolves the prior CONDITIONAL items (slide 10 overlap, slide 14 Nexus default/framing, slide 6 Capitolio venue + toggle, v1.1 attestation, slide index). Build/lint/PDF/interactives/videos regress clean. Brief v1.1 byte identity remains off-repo by design (`V1.1-ATTESTATION.md`); that limit is documented and is not a deck blocker.

---

*End of CHECK v3.*