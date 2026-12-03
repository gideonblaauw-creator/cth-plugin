# CHECK v3.1 — cth-estrategia-2027 (independent checker)

**Role:** Separate checker (did not author maker `REPORT.md`).  
**Branch:** `deck/cth-estrategia-2027-v3.1`  
**Maker head in:** `32ace1fce245b07427c8e8d61f428980f33f36a7`  
**Checker head out:** branch tip at review publish — run `git rev-parse HEAD` on `deck/cth-estrategia-2027-v3.1` (code fixes in `6352ee85cafa2d69f33ce687cc7f10aa68c84f16`)  

Evidence PNGs: `review/v3.1-check/`. Metrics: `metrics-pre-fix.json`, `metrics-final.json` (post-fix).

## Fixes applied (checker, slide 6 only)

| Area | Change |
|------|--------|
| Legibility | Navy gradient scrim (~88–92%), 4px blur + slight scale on full-bleed layers so projected slide text in the event photo does not compete with foreground copy. |
| Footer | Wrapped photo credit, `cth-source`, and `fp-foot` in `fp-programs-events__footstack` (flex column, 6px gaps); clipped `fp-event-bg` overflow from blur/scale. |

---

## Verdicts

### 1. Scope — **PASS**

`git diff origin/main...HEAD --stat` (maker baseline) touched only `decks/cth-estrategia-2027/` (7 paths incl. `REPORT.md`, PDF, assets). Videos `baviera-plume-orbit` and `mompox-flood-orbit` (`.mp4`/`.webm`) byte-identical to `origin/main`. No diff on `deck-meta.json`, `deck.yaml`, or repo-level gate manifests.

### 2. Slide 6 Datathon tab — **PASS** (after checker footer/scrim fixes)

| Check | Result |
|-------|--------|
| Event photo full-bleed under navy scrim | `fp-event-bg` absolute inset; layer `background-size: cover` — `slide06-datathon-default.png` |
| Venue / Landing swap background | `slide06-datathon-venue.png`, `slide06-datathon-landing.png` |
| CLP26 tab | `slide06-clp26-photo.png`, results panel `slide06-clp26-results.png` |
| Results table sortable | `clpSortChanged: true` in `metrics-final.json` |
| `[PENDIENTE]` unchanged | Same strings on slide 6 bullets + CLP table as maker (`index.html` lines 160–191) |

**Maker gap (fixed by checker):** Pre-fix footer overlap (`metrics-pre-fix.json`: `source_foot_overlap: true`, `gap_source_to_foot: -26`).

### 3. Legibility — **PASS** (after checker fix)

**Pre-fix:** **FAIL** — projected Spanish copy on the stage screen remained readable through 78% flat scrim; competed with title/bullets (`slide06-datathon-default.png` at maker head equivalent).

**Post-fix:** **PASS** — stronger gradient scrim (88–92%) + blur on photo layers; foreground title/toggles/bullets remain high-contrast white/cyan on navy. **WCAG AA estimate:** white title/body on effective navy field ≈ **≥7:1** (normal text ≥4.5:1). Residual faint bokeh at upper-right does not read as competing text.

### 4. Footer — **PASS** (after checker fix)

**Pre-fix:** **FAIL** — photo credit, source line, and CONFIDENTIAL footer shared the same band (`source_foot_overlap: true`).

**Post-fix:** **PASS** — stacked footers, no bbox overlap; **6px** gaps between credit → source → confidential (`metrics-final.json`). See `slide06-datathon-default.png`, `slide06-datathon-venue.png`.

### 5. Photo — **PASS**

| Criterion | Evidence |
|-----------|----------|
| Subject | Datatón **pitch session**: single presenter on stage, projected deck, auditorium — **not** a posed team/group portrait or hands close-up (`datathon-event-stage.webp`). |
| Credit | `image-credits.md` row `datathon-event-stage.webp` + live `#prog-event-credit` line. |
| Size | **54,966 bytes** (<400 KB); **1920×1080** WebP — not visibly pixelated at 1920px in captures. |

### 6. CLP26 — **PASS**

No 2026 CLP event photo in repo (maker note confirmed). CLP26 tab uses `clp26-earth-obs.webp` (earth-obs stock, no people); credit updates via JS to NASA/JSC line — `slide06-clp26-photo.png`. Results copy still marks board verify **`[PENDIENTE]`**.

### 7. Build + lint + interactives — **PASS**

| Gate | Result |
|------|--------|
| `tools/reveal/build.sh cth-estrategia-2027` | Exit **0**; **23** slides printed; PDF re-exported after checker edits |
| `tools/reveal/lint.sh cth-estrategia-2027` | Exit **0** (incl. Chromium overflow after `fp-event-bg { overflow: hidden }`) |
| Console errors (slide 6 + spot-check path) | `[]` in `metrics-final.json` |
| Radar toggle | `spot-radar-revenue.png`, `spot-radar-equal.png` |
| Scenario sliders default | programs **100**, sandbox **10**; total line includes **USD 340K** baseline |
| Videos | `autoplay: false`, `paused: true` on both orbit assets |

---

## Overall

| Item | Verdict |
|------|---------|
| 1 Scope | **PASS** |
| 2 Slide 6 behaviour | **PASS** |
| 3 Legibility | **PASS** (checker fix) |
| 4 Footer | **PASS** (checker fix) |
| 5 Photo | **PASS** |
| 6 CLP26 | **PASS** |
| 7 Build/lint/interactives | **PASS** |

**Ship recommendation:** Slide 6 v3.1 meets Gideon's full-bleed + navy scrim rule after checker CSS/HTML fixes; ready for Gideon review on PR #216 (no deploy performed).

---

**Final head SHA:** `88fc895ab25cceeeba68e1db1017bea8afa404d5`