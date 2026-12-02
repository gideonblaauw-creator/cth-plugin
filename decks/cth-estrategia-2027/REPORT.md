# Hands report — CleantechHUB · 2027 Strategy Brief (cth-estrategia-2027)

**Branch:** `deck/cth-estrategia-2027-interactive`  
**Lane:** `decks/cth-estrategia-2027/` only · **gated:** true · **no deploy**

## Slide list (type + title)

| # | Type | Title |
|---|------|--------|
| 1 | cover | CleantechHUB · 2027 Strategy Brief |
| 2 | contents | We walk the 2027 brief from mission through revenue and notes |
| 3 | statement | Cleantech-driven innovation through entrepreneurship. |
| 4 | ecosystem | Four equal pillars work in sync — none of them leads |
| 5 | title-bullets | Programs carries a 100K base and a 500K GIZ upside that is not confirmed |
| 6 | title-bullets | Growth targets a 20M raise in 2027 on a success-fee-only model |
| 7 | data-table | Qualifying gates and rubric v2 score startups before they enter the pipeline |
| 8 | chart-proof | The 2027 raise target is about three times this year's 6M |
| 9 | title-bullets | Datalab stacks three layers and targets ten Sandbox pilots in 2027 |
| 10 | title-bullets | Nexus connects the ecosystem — revenue stays at zero |
| 11 | team-grid | The AI bot fleet operates; Gideon approves what goes out |
| 12 | chart-proof | Baseline revenue USD 340K against a ~USD 500K target (with upside) |
| 13 | chart-proof | Radar plots 2027 revenue by pillar — or equal weight on toggle |
| 14 | chart-proof | Sliders stress Programs upside and Sandbox pilots against the USD 340K baseline |
| 15 | stat-band | 2026 was difficult — 2027 sets the revenue and raise targets |
| 16 | data-table | 2027 revenue map by pillar |
| 17 | title-bullets | Notes for the board |
| 18 | closing | Thank you — Advisory Board |

## Typography (1920×1080)

| Selector | Before | After |
|----------|--------|-------|
| `.fp-table` | 22px | **24px** |
| `.fp-table th` | 21px | **24px** |
| `.fp-table--c5` / `th` | 20px | **24px** |
| `.fp-note` | 21px | **24px** |
| `.cth-source` | 17px (15px on chart slides) | unchanged (exception) |
| `.fp-foot` | 18px | unchanged (exception) |

Per FODESEP deck look, source lines and footer stay smaller at 1080p; tables and `.fp-note` are not shrunk below 24px.

## Interactive controls tested

| Control | States captured | Result |
|---------|-----------------|--------|
| Radar view toggle | revenue (default), equal weight | `interaction-radar-revenue.png`, `interaction-radar-equal.png` |
| Programs + Sandbox sliders | default (100K + 10 pilots), min (100K + 0 pilots → USD 300K), max (500K + 10 pilots → ~USD 740K) | `interaction-scenario-default.png`, `interaction-scenario-min.png`, `interaction-scenario-max.png` |
| Scenario default label | 10 pilots × USD 4K, Programs 100K base | Readout **Baseline USD 340K** |
| Year toggle | 2026, 2027 | `interaction-year-2026.png`, `interaction-year-2027.png` (2027 shows baseline ~340K and target ~500K) |

## Screenshots

- Slides: `review/slide-01.png` … `slide-18.png`
- Interactions: `review/interaction-*.png`

## Build / lint / console

- `tools/reveal/build.sh cth-estrategia-2027` — exit 0 · 18 slides / 18 PDF pages
- `tools/reveal/lint.sh cth-estrategia-2027` — exit 0 (pypdf installed on Cloud VM for font check)
- Static serve smoke: no console errors; `link rel="icon"` → `assets/cth-logo.png` (no favicon 404)

## Text / marker changes (summary)

- **Jop Blom** on cover, team slide, `deck.yaml` notes; removed all `[verificar]` name markers.
- **USD** throughout; removed all `USD [verificar]` markers in HTML and `deck-interactive.js`.
- **Programs slide:** Suriname (CTCN) mapping USD 100K under Nexus; **FODESEP: a separate proposal** (no amount).
- **Revenue:** baseline USD 340K and target ~USD 500K (with upside) on charts, table, stat-band 2027, slider default, and notes; ~USD 740K full-upside retained.
- **Slide 14:** sandbox default 10 pilots; pilot-driven Datalab note; baseline readout.
- **Slide 17:** retitled **Notes**; only fee-model check and Datalab 10×4K remain; contents agenda item 06 → Notes.
- **Favicon:** `assets/cth-logo.png`.

**Checker:** do not treat this report as PASS.