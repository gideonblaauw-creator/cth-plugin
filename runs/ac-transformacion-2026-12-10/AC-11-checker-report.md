# AC-11 — Independent checker report: AC-08 ES Meeting Deck (PR #269)

**Checker:** AC-11 (Cloud Hands, maker ≠ checker) · **Date:** 10 Dec 2026 (UTC)  
**Maker audited:** AC-08 · **Branch:** `origin/cursor/ac-08-extend-deck-9263` · **PR:** [#269](https://github.com/gideonblaauw-creator/cth-plugin/pull/269)  
**Base deck:** PR [#245](https://github.com/gideonblaauw-creator/cth-plugin/pull/245) (`cursor/cth-air4u-actransformacion-deck-531c`)  
**Schema:** `origin/cursor/fb-07-accelerator-map-2897:nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json`  
**Checker did not** edit PR #269 branch, merge, deploy, or circulate externally.

---

## Verdict: **PASS**

AC-08 correctly extends the PR #245 gated Spanish deck on slug `cth-air4u-actransformacion-2026-12-11` (11 → 12 slides). Build lint, page parity, schema validation, SHA256 control assets, Wave 1 content integration, and commercial guardrails meet AC-01 / checker criteria for a **draft** PR. Non-blocking doc drift in `PLAN.md` is noted below.

---

## Verification table

| Check | Method | Expected | Result |
|-------|--------|----------|--------|
| PR #245 extension (same slug, not second deck) | `git diff origin/cursor/cth-air4u-actransformacion-deck-531c...origin/cursor/ac-08-extend-deck-9263`; `deck-meta.json` slug | Same `cth-air4u-actransformacion-2026-12-11` | **PASS** — slug unchanged; AC-08 commits stack on PR #245 history; **+1** slide vs PR #245 (`11` → `12` `type:` blocks in `deck.yaml`) |
| `tools/reveal/lint.sh cth-air4u-actransformacion-2026-12-11` | After `tools/reveal/build.sh` ( `dist/` gitignored) + `pip install pypdf` | Exit **0** | **PASS** — exit **0** (`lint OK for decks/cth-air4u-actransformacion-2026-12-11`) |
| Slide count (HTML) | `data-cth-type` sections in `index.html` | **12** | **PASS** — **12** |
| PDF page count | `pypdf` / decktape build log | **12** pages, parity with slides | **PASS** — **12** pages; lint PDF page check **12 == 12** |
| Overflow | Chromium `overflow-check.mjs` via lint | Zero overflow | **PASS** — no overflow lines in lint output |
| Language ES | `deck-meta.json` `language`, slide copy | Spanish throughout | **PASS** — `lang: es`; visible copy Spanish; closing URL label only EN token |
| Canonical name **AC Transformación** | `deck.yaml`, slides | Not “AC Consultores” on slides | **PASS** — partner card and process steps use **AC Transformación** |
| CTH brand | `lint.sh` colours/fonts | On-palette theme | **PASS** — lint colours/fonts/remote-font checks clean |
| M1–M6 / commercial guardrail (PDF) | `pdftotext … \| grep -iE 'M[1-6]\|7,?000\|…\|SIGRA\|comisi[oó]n\|IVA'` | Zero hits | **PASS** — **zero matches** |
| M1–M6 / commercial guardrail (visible slides) | Strip `<aside class="notes">` then same grep | Zero hits | **PASS** — **zero matches** |
| M1–M6 / commercial guardrail (full HTML/YAML) | Ripgrep deck tree | No commercial facts | **PASS** — no USD 7k/4k, IVA, SIGRA, 92M, or `comisión` pricing; speaker notes only reference guardrail meta (`M1–M6 comerciales fuera del deck`, `sin precios ni comisiones en pantalla`) — see citations |
| `ac-08.asset.control.json` vs schema v5 | `jsonschema -i … RUN-FILE-SCHEMA.v5.json` | Exit **0** | **PASS** — exit **0** |
| SHA256 listed assets | Recompute vs `assets[].sha256` | All match | **PASS** — all **4** files match control JSON |
| Wave integration (AC-04 / AC-07 / AC-03) | Cross-read Wave 1 artefacts + deck slides 4–5, 11 | Accurate synthesis; no invented prices/dates | **PASS** — see §Content integration |

---

## PR #245 extension evidence

- **Slug:** `decks/cth-air4u-actransformacion-2026-12-11/deck-meta.json` — identical on PR #245 and PR #269.
- **Diff base:** `git diff origin/cursor/cth-air4u-actransformacion-deck-531c...origin/cursor/ac-08-extend-deck-9263` touches the same deck directory plus `runs/ac-transformacion-2026-12-10/ac-08.asset.control.json` (no second slug under `decks/`).
- **Structural change:** New benchmark slide (slide 4), expanded two-phase handbook slide (slide 5), decisions slide (slide 11), extra closing slide 12; contents block updated for six agenda items.

---

## Build and lint (checker-run)

```text
cd tools/reveal && ./build.sh cth-air4u-actransformacion-2026-12-11   # dist/ not in git (.gitignore)
tools/reveal/lint.sh cth-air4u-actransformacion-2026-12-11          # exit 0
```

Committed PDF on branch was used for SHA256 validation (not the transient rebuild).

---

## Guardrail grep proof

**PDF (`pdftotext`):** no matches for `M1`–`M6`, `7000`, `7k`, `4000`, `4k`, `92M`, `SIGRA`, `comisión`, `IVA`.

**Speaker notes (meta only, not in PDF):**

```49:49:decks/cth-air4u-actransformacion-2026-12-11/deck.yaml
    notes: "Síntesis AC-04 (10 dic 2026); sin precios ni comisiones en pantalla."
```

```147:147:decks/cth-air4u-actransformacion-2026-12-11/deck.yaml
    notes: "M1–M6 comerciales fuera del deck por guardrail AC-01; venue Externado [PENDIENTE] en fuentes."
```

**Decisions slide eyebrow (on-slide, non-commercial):**

```138:141:decks/cth-air4u-actransformacion-2026-12-11/deck.yaml
  - type: title-bullets
    title: "Decisiones clave para hoy (11 dic)"
    eyebrow: "Cierre de la sesión · sin temas comerciales internos"
```

No Miguel Rozo commercial questions, fee amounts, IVA treatment, AC commission, or SIGRA COP figures appear in slide body or PDF.

---

## Schema v5 and SHA256

| Asset | SHA256 (computed) | Matches control |
|-------|-------------------|-----------------|
| `decks/.../cth-air4u-actransformacion-2026-12-11.pdf` | `ba58ef6355b1608ee9416deacda571f8301065fa1abfbb41cc0e4a27c068073d` | Yes |
| `decks/.../index.html` | `9c425013360d051e2f37ba4c2a84031c4e5977cb95962d5d3080adcb55fbfc71` | Yes |
| `decks/.../deck.yaml` | `f04173b6f4d9c825365e2091f0725ce7a5356e061e6952cfcf458793877e04a0` | Yes |
| `decks/.../deck-meta.json` | `4a355e82b04a56cfb068be6942ed57b183ee9fbefd9a8095992810b61611502f` | Yes |

`runs/ac-transformacion-2026-12-10/ac-08.asset.control.json`: `jsonschema` validation exit **0** against RUN-FILE-SCHEMA v5.

---

## Content integration (slides 4, 5, 11)

| Slide | Claim | Wave source | Checker assessment |
|-------|-------|-------------|-------------------|
| **4** — “Dónde encaja el trípode” | 16 verified programmes; LatAm GRI/reporting vs global ESG data governance; two-phase whitespace | **AC-04** `AC-04-packaging-benchmark.md` (16-row table, §3 gap analysis) + **AC-03** executive patterns (reporting-heavy LatAm vs decision-oriented global workshops) | **PASS** — eyebrow cites **16 programas**; bullets align with AC-04 §3 without copying provider prices; no invented programme names on slide |
| **5** — “Manual del taller y modelo en dos fases” | Fase 1 Datalab+Air4U, Fase 2 AC Transformación, carta, taller **25–30**, piloto **1–3**, sandbox **30–60** días | **AC-07** `AC-07-Workshop-Handbook-ES.md` §2–3; allowed figures in `SOURCES.md` | **PASS** — matches handbook spine; dates Jan/Feb 2027 only as already in Granola-backed sources |
| **11** — “Decisiones clave para hoy” | Venue Externado `[PENDIENTE]`, convocatoria enero, roles, pilot profile | Granola + AC-06-style planning list; M1–M6 excluded on-slide | **PASS** — operational decisions only; `[PENDIENTE]` on venue |

Allowed figures in deck match `SOURCES.md` and AC-07 (1–3 clients, 25–30 participants, 30–60 days, ~2 weeks). No dollar amounts or emission **20–50%** promise on slides.

---

## Non-blocking observations (do not change verdict)

1. **`PLAN.md` drift** — still describes **11** slides / old slide map (“Done when” §3). Deck is **12** slides. Maker may update on PR #269.

```61:63:decks/cth-air4u-actransformacion-2026-12-11/PLAN.md
1. `tools/reveal/outline.sh decks/cth-air4u-actransformacion-2026-12-11/deck.yaml` exits 0.
2. `tools/reveal/lint.sh cth-air4u-actransformacion-2026-12-11` exits 0.
3. PDF has **11** pages; `review/slide-01.png` … `slide-11.png` committed.
```

2. **`depends_on`** in `ac-08.asset.control.json` lists AC-02, AC-04, AC-05 but not **AC-07** (handbook content is on slide 5). Optional metadata fix on maker branch.

3. **Lint prerequisite** — `dist/` is gitignored; CI/reviewers must run `build.sh` before `lint.sh` (standard reveal toolkit pattern).

---

## Recommendation

- **PR #269:** Remain **draft**; **no merge / deploy** until Gideon GO (per control JSON `hitl`).
- **AC-08:** **PASS** for Wave 1 guardrails and meeting use after Gideon approval.
- Optional maker follow-up: refresh `PLAN.md` slide map to 12 slides; add AC-07 to `depends_on` if schema hygiene desired.