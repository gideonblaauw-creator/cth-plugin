# RECHECK v3.1 — cth-estrategia-2027 (fresh checker)

**Role:** Independent re-check after prior checker fixes; did not trust `CHECK-v3.1.md` without re-running gates.  
**Branch:** `deck/cth-estrategia-2027-v3.1` (PR #216)  
**Baseline reviewed:** `c6af6bc4cee527b917f6e4993171e130f972c868`  
**Evidence:** `review/v3.1-recheck/` (`metrics-recheck.json`, captures at **1280×720** and **1920×1080**)

## Change applied this recheck (slide 6 only)

| Area | Change |
|------|--------|
| Header logo | `#slide-programs-events` `.fp-head__logo` → `assets/cth-logo-white.png` (same pattern as `fp-statement__logo` / `fp-closing__logo` on navy statement slides). Prior tip used `cth-logo.png` (navy-on-navy over scrim). |

Post-fix: `tools/reveal/build.sh cth-estrategia-2027` (exit 0, **23** slides, PDF re-exported), `tools/reveal/lint.sh cth-estrategia-2027` (exit 0).

---

## Verdicts

### 1. Scope — **PASS**

- `git diff origin/main...HEAD --stat` touches only `decks/cth-estrategia-2027/` (no paths outside deck tree).
- Orbit videos `baviera-plume-orbit` / `mompox-flood-orbit` (`.mp4`, `.webm`) **byte-identical** to `origin/main` (`cmp` on branch tip before logo commit).
- No diff on `decks/cth-estrategia-2027/deck-meta.json`, `deck.yaml`, or repo `decks.json`.

### 2. Slide 6 behaviour — **PASS**

| Check | Evidence |
|-------|----------|
| Event photo full-bleed + navy scrim (+ blur on layer) | `slide06-default-1920x1080.png`; CSS `fp-event-bg__scrim` gradient 88–92% navy; layer `blur(4px)` |
| Title / bullets / toggles legible | White/cyan foreground on navy field in captures |
| Venue / Landing swap background | `slide06-venue-*.png`, `slide06-landing-*.png` |
| CLP26 tab photo + results | `slide06-clp26-photo.png`, `slide06-clp26-results.png` |
| Results table sortable | `clpSortChanged: true` in `metrics-recheck.json` |
| `[PENDIENTE]` unchanged on slide 6 | Same strings in CLP table + bullets as at `c6af6bc` (`pendienteOnSlide6: 9`) |

### 3. Footer spacing (measured in browser) — **PASS**

| Viewport | `source_foot_overlap` | `gap_source_to_foot` | `gap_credit_to_source` | Capture |
|----------|----------------------|----------------------|------------------------|---------|
| 1920×1080 | false | **6px** | **6px** | `slide06-default-1920x1080.png` |
| 1280×720 | false | **4px** | **4px** | `slide06-default-1280x720.png` |

Photo credit, `cth-source`, and CONFIDENTIAL footer are stacked in `fp-programs-events__footstack`; no bbox overlap at either size (`metrics-recheck.json` → `footerByViewport`).

### 4. Slide 6 header logo — **PASS** (fixed this recheck)

| State | Result |
|-------|--------|
| At `c6af6bc` | **FAIL** — `cth-logo.png` on navy scrim (nearly invisible). |
| After fix | **PASS** — `logoSrc`: `assets/cth-logo-white.png`; visible in `slide06-default-1920x1080.png` (top-right). |

### 5. Build + lint + deck integrity — **PASS**

| Gate | Result |
|------|--------|
| Build | Exit **0**; printed **23/23** slides; PDF updated |
| Lint | Exit **0** (Chromium overflow check included) |
| Console on capture path | `consoleErrors: []` |
| Radar / scenario spot-check | `spot-radar-revenue.png`, `spot-radar-equal.png`; sliders programs **100**, sandbox **10**; total includes **USD 340K** baseline |
| Videos | `autoplay: false`, `paused: true` on both orbit assets |

### 6. Regression spot-check (slides 2–5, 7–23) — **PASS**

- `git diff origin/main...HEAD -- decks/cth-estrategia-2027/index.html` modifies only `#slide-programs-events`; all other `<section>` blocks unchanged vs `origin/main`.
- Headless renders: `review/v3.1-recheck/spot-slide-02.png` … `spot-slide-23.png` (slides 2–5, 7–23; slide 6 covered above).

### 7. Photo asset (slide 6 default) — **PASS**

- `datathon-event-stage.webp`: **55,966 bytes**, **1920×1080** WebP; pitch-session stage shot (not group portrait).
- Credit row in `image-credits.md` + live `#prog-event-credit` line.

---

## Overall

| # | Item | Verdict |
|---|------|---------|
| 1 | Scope | **PASS** |
| 2 | Slide 6 behaviour | **PASS** |
| 3 | Footer @ 1280×720 & 1920×1080 | **PASS** |
| 4 | Slide 6 white logo | **PASS** (this recheck) |
| 5 | Build / lint / 23 slides / console | **PASS** |
| 6 | Non–slide-6 regressions | **PASS** |
| 7 | Datathon photo | **PASS** |

**Note on `CHECK-v3.1.md`:** Prior checker report overall **PASS** but did not flag slide-6 logo contrast; fresh browser review at `c6af6bc` confirmed **FAIL** on item 4 until white logo swap.

**Final head SHA:** `111dd63034f77464ae36943ed53609ed1c3aa5ed`