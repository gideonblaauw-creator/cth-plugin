# Hands report — CleantechHUB · 2027 Strategy Brief (cth-estrategia-2027)

**Branch:** `deck/cth-estrategia-2027-interactive`  
**Lane:** `decks/cth-estrategia-2027/` only · **gated:** true · **no deploy**

## Slide list (type + title)

| # | Type | Title |
|---|------|--------|
| 1 | cover | CleantechHUB · 2027 Strategy Brief |
| 2 | contents | We walk the 2027 brief from mission through revenue and open flags |
| 3 | statement | Cleantech-driven innovation through entrepreneurship. |
| 4 | ecosystem | Four equal pillars work in sync — none of them leads |
| 5 | title-bullets | Programs carries a 100K base and a 500K GIZ upside that is not confirmed |
| 6 | title-bullets | Growth targets a 20M raise in 2027 on a success-fee-only model |
| 7 | data-table | Qualifying gates and rubric v2 score startups before they enter the pipeline |
| 8 | chart-proof | The 2027 raise target is about three times this year's 6M |
| 9 | title-bullets | Datalab stacks three layers and targets ten Sandbox pilots in 2027 |
| 10 | title-bullets | Nexus connects the ecosystem — revenue stays at zero |
| 11 | team-grid | The AI bot fleet operates; Gideon approves what goes out |
| 12 | chart-proof | Base revenue nears 340K against a ~500K target line |
| 13 | chart-proof | Radar plots 2027 revenue by pillar — or equal weight on toggle |
| 14 | chart-proof | Sliders stress Programs upside and Sandbox pilots against ~500K |
| 15 | stat-band | 2026 was difficult — 2027 sets the revenue and raise targets |
| 16 | data-table | 2027 revenue map by pillar |
| 17 | title-bullets | Open flags — wording kept from the brief |
| 18 | closing | Thank you — Advisory Board |

## Interactive controls tested

| Control | States captured |
|---------|-----------------|
| Radar view toggle | `2027 revenue` (default) · `equal weight (structure)` → `review/interaction-radar-revenue.png`, `interaction-radar-equal.png` |
| Programs slider | min 100K · max 500K (unconfirmed) → `interaction-scenario-min.png`, `interaction-scenario-max.png` |
| Sandbox pilots slider | 0 · 10 × USD 4K (paired with Programs min/max shots) |
| Year toggle | 2026 view · 2027 view → `interaction-year-2026.png`, `interaction-year-2027.png` |
| Raise bar chart | static (decktape) on slide 8 |
| Revenue map bars | static (decktape) on slide 12 |

## Screenshots

- All slides (1920×1080): `decks/cth-estrategia-2027/review/slide-01.png` … `slide-18.png`
- Contact sheet: `decks/cth-estrategia-2027/review/contact-sheet.png`
- Interactions: `decks/cth-estrategia-2027/review/interaction-*.png`

## Build / lint

- `tools/reveal/build.sh cth-estrategia-2027` — exit 0 · 18 slides / 18 PDF pages
- `tools/reveal/lint.sh cth-estrategia-2027` — exit 0 (with pypdf for font check in Cloud VM)

## Numbers not sourced

None — all metrics map in `SOURCES.md`. Equal-weight radar uses structural 100s only (not scores). Datalab upgrades remain unquantified per brief.

**Checker:** do not treat this report as PASS.