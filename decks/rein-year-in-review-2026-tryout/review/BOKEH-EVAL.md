# Bokeh evaluation — REIN reveal decks (Dec 2026)

Reference: [bokeh/bokeh](https://github.com/bokeh/bokeh) (BSD-3-Clause). Evaluated for embedding interactive charts in CleantechHUB `tools/reveal/` decks and REIN Hubs partner narratives.

## Package facts

| Item | Value |
|------|--------|
| License | BSD-3-Clause (GitHub API, SPDX `BSD-3-Clause`) |
| Current release | **3.10.2** on PyPI (Dec 2026); GitHub release tags lag the PyPI publish cadence |
| PyPI wheel (`bokeh` only) | ~6.5 MB (`bokeh-3.10.2-py3-none-any.whl`) |
| Browser JS (minimal set) | `bokeh.min.js` ~1.36 MB + `bokeh-widgets.min.js` ~0.38 MB ≈ **1.7 MB** gzipped-on-wire less; full static tree including gl/tables/mathjax ≈ **4.3 MB** |

Python is used at **authoring time** (notebooks or `scripts/generate_bokeh.py` in the tryout deck). The shipped deck vendors only the JS runtime.

## `bokeh.embed` in reveal.js

| Mode | Offline | Self-contained slide |
|------|---------|----------------------|
| `components()` + `INLINE` resources in `file_html` | Yes — inlines BokehJS | Yes — paste `div` + autoload `script` into a `<section>` |
| `file_html(..., INLINE)` | Yes | Whole chart as one HTML fragment (heavy if repeated) |
| `json_item()` | Needs BokehJS on page | Yes — JSON blob + one shared runtime |
| `CDN` resources | No | Points at `cdn.bokeh.org` |

**Recommendation for CTH/REIN:** generate with `components()` in a build script, ship `assets/lib/bokeh.min.js` (+ `bokeh-widgets.min.js` when toolbars/hover are used), load charts **lazily on `slidechanged`** so hidden slides do not initialise WebGL/canvas upfront.

## reveal.js slide changes (hidden slides)

Bokeh charts on `display:none` slides often render at zero size. mitigations:

1. **Lazy embed** when the slide becomes active (tryout: `assets/deck-bokeh.js`).
2. On `slidechanged`, call `document.trigger('resize')` / Bokeh's document resize hook (same pattern as Chart.js `resize()` in `decks/cth-estrategia-2027/assets/deck-interactive.js`).
3. Optional `Reveal.on('slidechanged', () => window.dispatchEvent(new Event('resize')))`.

Without lazy load + resize, zoom/pan toolbars and hover hit-targets are wrong on first paint.

## Print / decktape / PDF

decktape loads `?decktape=1`. Headless Chromium does execute Bokeh, but timing and zero-size slides make live canvas export **unreliable** for PDF parity.

| Approach | PDF result |
|----------|------------|
| Live Bokeh only | Intermittent blank chart panels in decktape |
| **Static PNG fallback** toggled via `body.deck-static` / `print-pdf` (tryout pattern) | **Reliable** — matches `decks/zidi-meg-2026-12-01` Chart.js fallback pattern |
| `export_png()` / Selenium / Playwright at build time | Good CI artefact; same PNGs used as fallbacks |

Tryout build: `tools/reveal/build.sh rein-year-in-review-2026-tryout` → **9 slides / 9 PDF pages** with PNG fallbacks visible on chart slides.

## Mobile / touch

- Hover tools require a tap; Bokeh maps hover to inspection on touch devices.
- Pinch/zoom competes with reveal.js zoom plugin — disable reveal zoom on chart slides or limit tools to `tap`/`pan`.
- Wheel zoom inside a chart captures scroll; prefer `box_zoom` + `reset` for presenter laptops only.

## Theming (REIN Hubs)

Fully supported via Python-side `figure()` theming:

- Colors: `#335D4F`, `#FF6633`, `#222A27`, `#5F6663`, `#C9D6D1` (`skills/rein-hubs-brand/SKILL.md`).
- Fonts: set `title.text_font`, axis label fonts to match Poppins/Open Sans loaded in deck CSS (web fonts must be loaded before PNG export).

Do not apply CTH stage greens as primaries on REIN decks unless co-branding.

## Bundle weight vs repo chart stacks

| Stack | Where used | Approx. front-end weight | Strength |
|-------|------------|--------------------------|----------|
| **CSS bar stubs** | `tools/reveal/library/types/chart-proof.njk` | ~0 | Placeholder only |
| **Chart.js 4.5** | `decks/cth-estrategia-2027`, `decks/nexus-co2`, `decks/_templates/clp26-rein-shell` | ~200 KB UMD | Canvas charts, good PDF fallbacks |
| **D3 7** | `decks/nexus-co2` (SVG bar), shell map | ~250 KB | Custom SVG, maps |
| **Inline SVG** | `decks/rein-academic-city-ghana` | ~0 | Budget / year bars, no interaction |
| **Bokeh 3.10** | tryout deck | ~1.7 MB+ JS | Python-authored, hover/zoom/toolbar, scientific density |

Adding Bokeh to a reveal deck is **~8–10× heavier** than Chart.js alone.

## Verdict

### Fits

- **chart-proof** and **stat-band** slides when data is prepared in Python (Datalab, Nexus extracts, handoff notebooks) and needs hover, zoom, or linked brushing.
- **data-table** drilldown prototypes (Bokeh DataTable / `bokeh-tables`) for internal gated decks.
- **Datalab demos** where the authoring lane already uses Python and reproducible scripts matter more than minimal JS bytes.

### Does not fit

- Lightweight partner PDFs that must email well — use SVG or Chart.js + PNG fallback.
- Decks with **no Python build step** in CI — Bokeh adds generator complexity vs vendoring Chart.js.
- Mobile-first audience decks with heavy hover — touch UX is weaker than simple canvas bars.

### Compared to current CTH practice

Stay on **Chart.js + PNG fallback** for default reveal chart-proof slides. Adopt **Bokeh** only when a ticket explicitly needs Python-generated interaction and accepts the JS weight + build script. Keep **D3/SVG** for maps and bespoke editorial diagrams (`skills/diagram-design`).

## Tryout evidence

- Deck: `decks/rein-year-in-review-2026-tryout/` (3 Bokeh charts, lazy load, PNG fallbacks, decktape PDF).
- Generator: `scripts/generate_bokeh.py`.
- Review artefact: PDF `rein-year-in-review-2026-tryout.pdf` (9 pages).