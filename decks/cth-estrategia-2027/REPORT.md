# Hands report — CleantechHUB · 2027 Strategy Brief v3.1 (cth-estrategia-2027)

**Branch:** `deck/cth-estrategia-2027-v3.1`  
**Base:** `origin/main` @ merge `fcabb0cf5ea8a27ef82ab2db257c0cfa12a1c184` (live v3)  
**Lane:** `decks/cth-estrategia-2027/` only (+ `REPORT.md`, `SOURCES.md`, `image-credits.md`) · **gated:** unchanged · **no deploy**

**Skills loaded:** `skills/reveal-deck-build/SKILL.md` (no `reveal-deck-hands` slug in repo), `skills/cth-html-deck-visual/SKILL.md`, `skills/cleantechhub-brand/SKILL.md`  
**Gideon decision (2 Dec 2026):** one event photo per programme as full background under navy overlay.

## v3.1 change scope

Slide **6 only** (`#slide-programs-events`): full-bleed backgrounds with navy scrim; inline photo frame removed. All toggles, CLP results table, and **[PENDIENTE]** marks unchanged. Videos and other slides untouched.

## Event background photos (slide 6)

| Event | Asset | Source path / ID | People? | Scrim | WebP size |
|-------|-------|------------------|---------|-------|-----------|
| **Datathon** (default) | `assets/datathon-event-stage.webp` | `/opt/claude-files/Projects/Datalab/dataton-2026-photos/originals/dataton-2026-18.jpg` | Yes — single presenter on stage (not a group portrait) | `rgba(12, 73, 138, 0.78)` over photo | 55 966 B · 1920×1080 |
| **Datathon** (Venue toggle) | `assets/datathon-capitolio.webp` | Wikimedia via existing deck asset | No | same scrim | (existing) |
| **Datathon** (Landing UI toggle) | `assets/datathon-landing.webp` | Datalab archive (existing) | No (UI) | same scrim | (existing) |
| **CLP26** | `assets/clp26-earth-obs.webp` | Wikimedia / NASA JSC (existing v3 asset) | No | same scrim | (existing) |

**CLP26 real event photo:** **not found.** Searched v3 `REPORT.md` skip list, `/opt/claude-files/Projects/` (Datalab, Academy, CEE-Externado, Air4U, Presentations, Advisory Board), `gws drive files list` (queries: `CLP`, `ClimateLaunchpad`, `national final`, Aug 2026 images), and `decks/cth-clp26/` (absent on checkout). Left CLP26 background as v3 earth-obs placeholder.

**Datathon selection notes:** Wide stage pitch frame; excluded posed launch lineups (e.g. `dataton-2026-12.jpg`, `PHOTO-2026-11-24-17-04-22.jpg`) and workspace selfies per brief.

## Build / lint / exports

- `tools/reveal/build.sh cth-estrategia-2027` — exit 0 · **23 slides / 23 PDF pages**
- `CHROME_PATH=/usr/bin/chromium tools/reveal/lint.sh cth-estrategia-2027` — exit 0
- Exports: `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/interactive-v3.1/slide-06-datathon.png`, `slide-06-clp26.png`, `cth-estrategia-2027.pdf`

## Checker

Do **not** treat this report as PASS.