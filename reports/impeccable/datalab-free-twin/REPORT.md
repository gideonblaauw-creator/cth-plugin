# Impeccable tryout — `decks/datalab-free-twin`

**Run:** 2026-12-03 (after 16:00 COT) · **Cloud agent:** `bc-c51e3a00-7fcc-59cd-b3e5-5ac5c633ccc8`  
**Branch:** `cursor/impeccable-check-tryout-2026-12`  
**Target:** read-only web territory twins (not a Reveal slide deck). Deck content under `decks/datalab-free-twin/` was **not modified**.

## Scope note (CTH presentation rubric)

House rules in the ticket (Titillium titles, per-slide footer, print-PDF, ES/EN toggle) target **HTML slide decks**. This wedge is a **living-lab map UI** (`es-CO` only). Those rules are marked **N/A** unless noted; web-relevant rules (palette, Open Sans body, contrast, no people photos, no contact/pricing) still apply.

## Tooling pinned

| Item | Value |
|------|--------|
| Impeccable git SHA | `6b1eed9ab0ee4ae3b7257ed11024c70f91d5c607` |
| Upstream npm (at SHA) | 4.13.1 |
| Vendored path | `tools/impeccable/` |
| Detector CLI | `node <clone>/cli/bin/cli.js detect` (see `raw/commands.sh`) |

## Parts run vs skipped

| Part | Status |
|------|--------|
| `impeccable detect` on HTML + URLs @ **1280×720** | **Ran** |
| Agent playbooks **audit** + **critique** (Cloud Hands) | **Ran** (degraded single-context) |
| `impeccable live` / overlay inject | **Skipped** (read-only; no DOM inject) |
| `login`, Pro rules, `taste`, `walkthrough`, Chrome extension | **Skipped** (paid / account) |
| `npx impeccable@4.13.1` | **Failed** (`impeccable: not found` in this image); used cloned CLI at pinned SHA |

## Commands

Full shell log: [`raw/commands.sh`](raw/commands.sh)

```bash
cd decks/datalab-free-twin && node tools/proxy-server.mjs
node /tmp/impeccable/cli/bin/cli.js detect --json --viewport 1280x720 \
  http://127.0.0.1:8877/territories/bolivar/ \
  http://127.0.0.1:8877/territories/mompox/ \
  http://127.0.0.1:8877/territories/mompox/gemelo-3d/
```

Raw JSON: [`raw/detect-source.json`](raw/detect-source.json), [`raw/detect-url-1280x720.json`](raw/detect-url-1280x720.json)  
Agent reports: [`raw/audit-tryout.md`](raw/audit-tryout.md), [`raw/critique-tryout.md`](raw/critique-tryout.md)

## Finding counts (URL render, 1280×720)

| Category | Count |
|----------|------:|
| quality | 45 |
| slop | 18 |
| **Total** | **63** |

| Rule (antipattern) | Count |
|--------------------|------:|
| undersized-ui-text | 31 |
| side-tab | 12 |
| tiny-text | 5 |
| low-contrast | 5 |
| overused-font | 3 |
| cramped-padding | 2 |
| straggler | 1 |
| unbalanced-heading | 1 |
| unbalanced-text-box | 1 |
| nested-cards | 1 |
| dark-glow | 1 |

Source-only scan (HTML): **50** findings (29 quality, 21 slop). See raw JSON.

Full per-finding rows (63): [`FINDINGS-url.csv`](FINDINGS-url.csv) — columns match ticket (id, view, selector, category, severity, Impeccable text, crop path, CTH validity).

### Representative rows (URL scan)

| id | view | selector | category | severity | Impeccable (short) | crop | CTH |
|----|------|----------|----------|----------|-------------------|------|-----|
| U002 | es-01-bolivar-home | `body` | slop | warning | Overused font (Open Sans) | shots/es-01-bolivar-home.png | false flag (CTH body font) |
| U003 | es-02-mompox-mapa | `p.hero-credit` | quality | warning | Tiny body text 11.52px | crops/crop-mompox-hero-credit-tiny.png | valid |
| U004 | es-02-mompox-mapa | `#card-dossier` | slop | warning | Side-tab accent border | crops/crop-mompox-side-tab-card-dossier.png | valid (polish) |
| U007 | es-02-mompox-mapa | `h2 > span.layer-tier--cliente` | quality | warning | Undersized functional text 9.92px | shots/es-02-mompox-mapa.png | valid |
| U009 | es-02-mompox-mapa | `h2 > span.layer-tier--innovacion` | quality | warning | Low contrast on tier label | shots/es-02-mompox-mapa.png | valid |
| U012 | es-02-mompox-mapa | `a.btn.btn-cta` | quality | warning | Low contrast CTA | shots/es-05-mompox-capture-pilot.png | valid |
| U001 | es-01-bolivar-home | `#layer-panel > p.hint` | quality | advisory | Straggler line break | shots/es-01-bolivar-home.png | valid |

**Audit score (agent):** 13/20 Acceptable — see `raw/audit-tryout.md`.

## CTH house-rule spot checks (manual)

| Rule | Result |
|------|--------|
| Palette (blue, greens, teal; no purple AI gradient) | **Pass** — tokens `#0C498A`, `#2D6A4F`, etc. |
| Titillium titles | **N/A / gap** — headings use Open Sans bold (web twin, not slide template) |
| Open Sans body, regular weight default | **Pass** |
| AA contrast | **Partial** — detector flagged tier chips + CTA (see low-contrast rows) |
| Hero images unblocked (no scrim) | **Pass** — Mompox credit line only |
| No people photos | **Pass** — landscape Wikimedia |
| ES/EN toggle top right | **N/A** — no toggle (`shots/EN-NOT-APPLICABLE.md`) |
| Footer “CleantechHUB Datalab · \<mes\> 2026” | **N/A** — slide footer rule; attribution bar instead |
| No emails/phones/prices on surface | **Pass** on map UI (capture form collects email by design) |
| No draft/meta filenames on UI | **Pass** |
| print-pdf | **N/A** |
| Bolívar hero `linear-gradient` | **unsure** — on-brand marketing gradient vs flat-fill slide rule |

## Proof frames (1280×720, ES)

| File | Scene |
|------|--------|
| `shots/es-01-bolivar-home.png` | Bolívar territory map |
| `shots/es-02-mompox-mapa.png` | Mompox map tab |
| `shots/es-03-mompox-simulacion.png` | Flood simulation tab |
| `shots/es-04-mompox-gemelo3d.png` | 3D twin page |
| `shots/es-05-mompox-capture-pilot.png` | Pilot request modal |
| `shots/es-06-mompox-capture-report.png` | Report download modal |

Re-capture helper (optional): `reports/impeccable/datalab-free-twin/capture-shots.mjs` (requires local Playwright).

## For Presentations checker

Compare this report + proof PNGs to your independent review. Suggested focus: grouped **undersized-ui-text** (31), **side-tab** pattern (12), Bolívar gradient hero vs Mompox flat navy, and **overused-font** false flag on Open Sans.