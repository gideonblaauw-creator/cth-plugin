# Hands report — CleantechHUB · 2027 Strategy Brief v3 (cth-estrategia-2027)

**Branch:** `deck/cth-estrategia-2027-v3`  
**Base:** `origin/deck/cth-estrategia-2027-v2` (HEAD 75faa8b at branch start)  
**Lane:** `decks/cth-estrategia-2027/` only · **gated:** true · **no deploy** · **not merged**

**Skills:** `skills/reveal-deck-build/SKILL.md`, `skills/cleantechhub-brand/SKILL.md`.

## v3 deliverables

| Item | Location |
|------|----------|
| Interactive deck | `decks/cth-estrategia-2027/index.html` (+ `assets/deck-interactive.js`, `estrategia-skin.css`) |
| Brief v1.2 | `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/brief/CTH-Estrategia-2027-brief-v1.2.docx` (+ `.pdf`) |
| Review bundle | `decks/cth-estrategia-2027/review/v3/` (after build) |
| Archive copy | `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/interactive-v3/` (after build) |

## Slide list (v3 — 23 slides)

| # | Type | Title / focus | v3 change |
|---|------|----------------|-----------|
| 1 | cover | 2027 Strategy Brief | — |
| 2 | contents | Agenda | v3 Nexus/Mompox/Datathon/Teclogi |
| 3 | statement | Mission | — |
| 4 | ecosystem | Four pillars | — |
| 5 | title-bullets | Programs | — |
| 6 | **media-proof** | **Datathon & CLP26** | **NEW** toggle + CLP table filter/sort |
| 7 | title-bullets | Growth | — |
| 8 | data-table | Growth gates | — |
| 9 | chart-proof | Raise 6M → 20M | — |
| 10 | **title-bullets** | **Growth Services · Teclogi** | **NEW** |
| 11 | title-bullets | Datalab | — |
| 12 | showcase | Dual Living Lab videos | unchanged |
| 13 | **showcase** | **Mompox Living Lab screenshot** | **NEW** gallery |
| 14 | **showcase** | **Nexus platform screenshots** | **NEW** gallery + stat band |
| 15 | title-bullets | Nexus (text / REIN) | removed landscape hero |
| 16 | team-grid | Team | — |
| 17–19 | chart-proof | Revenue / radar / sliders | unchanged interactives |
| 20 | stat-band | 2026/2027 toggle | — |
| 21 | data-table | Revenue map | — |
| 22 | title-bullets | Notes | — |
| 23 | closing | Thank you | — |

*(Slide count confirmed by build output below.)*

### Slide index (checker / ticket alignment)

| # | Gallery / media |
|---|-----------------|
| 12 | Living Lab dual videos |
| 13 | Mompox Living Lab screenshot |
| 14 | Nexus Home / Ecosystem map gallery |

Slides **10–11** are Growth Services · Teclogi and Datalab copy (not the video pair).

## Screenshots (live URLs)

| Asset | URL | Timestamp (UTC) | Auth |
|-------|-----|-----------------|------|
| `nexus-home.webp` | https://nexus.cleantechhub.net/p/home | 2026-12-02T14:26Z | Public |
| `nexus-ecosystem-map.webp` | https://nexus.cleantechhub.net/ecosystem/ | 2026-12-02T14:31Z | Public |
| `mompox-living-lab.webp` | https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/?flood=1 | 2026-12-02T14:30Z | Public pilot (no login) |

`nexus.cleantechhub.net/p/map` returned HTTP failure in headless Chromium — ecosystem map used instead. Raw PNGs: `assets/screenshots/`.

## Photos (event / programme)

| File | Event | People? | Credit |
|------|-------|---------|--------|
| `datathon-capitolio.webp` | Datatón venue (slide 6 default) | No | Mavelus · Wikimedia CC BY-SA 4.0 · `image-credits.md` |
| `datathon-landing.webp` | Datatón | No (UI) | Datalab landing capture · toggle on slide 6 |
| `clp26-earth-obs.webp` | CLP26 context | No | NASA/JSC ISS view · Public Domain |
| `teclogi-warehouse.webp` | Growth / Teclogi | No | CTH Teclogi archive |

**Not used:** `/opt/claude-files/Projects/Datalab/dataton-2026-photos/**/*.jpg` — many contain identifiable people (per visual spot-check of filenames/dates); excluded per Gideon photo rule.

## CLP26 results handling

- Board report v9.2 §3: quantitative CLP metrics **[PENDIENTE]** — retained.
- Oct 2026 national lead draft (`clp26-cth-report-pdf-en_2026-10-19.pdf`) supplies draft figures on slide 6 table, each tagged **[PENDIENTE]** for board reconciliation.
- No invented winners beyond draft tracker citations.

## Teclogi / Growth

- Board-safe only: pipeline name, Series A preparation, success-fee Growth model (Brief v1.1 §4).
- No fees, valuation, investor names, or contract values from internal Teclogi IR files.

## Brief document

- Copied v1.1 → v1.2 (did not overwrite v1.1).
- Addendum sections: Nexus, Mompox, Datathon/CLP26, Growth/Teclogi (English).
- PDF: LibreOffice headless export.
- VPS v1.1 path and attestation limits: `brief/V1.1-ATTESTATION.md`.

## Build / lint / review

- `tools/reveal/build.sh cth-estrategia-2027` — exit 0 · **23 slides / 23 PDF pages**
- `CHROME_PATH=/usr/bin/chromium tools/reveal/lint.sh cth-estrategia-2027` — exit 0
- Review PNGs: `decks/cth-estrategia-2027/review/v3/slide-01.png` … `slide-23.png`, `contact-sheet.png`
- Archive: `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/interactive-v3/`

## Not found / open

- `decks/cth-clp26/` — not on this checkout (no remote branch); used commercial CLP26 report + board v9.2 instead.
- Nexus `/p/map` capture failed — ecosystem map substitute.
- `gws` Drive search not required — VPS archive sufficient for photos.
- CTH International 2027 draft still missing on VPS.

**Checker:** do not treat this report as PASS.