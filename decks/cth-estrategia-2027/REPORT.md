# Hands report — CleantechHUB · 2027 Strategy Brief v2 (cth-estrategia-2027)

**Branch:** `deck/cth-estrategia-2027-v2`  
**Lane:** `decks/cth-estrategia-2027/` only · **gated:** true · **no deploy** · **not merged**

**Skills loaded:** `skills/reveal-deck-build/SKILL.md`, `skills/cth-html-deck-visual/SKILL.md`, `skills/cleantechhub-brand/SKILL.md`.  
**`reveal-deck-hands`:** not present under `skills/` or `.cursor/` in this repo — followed `tools/reveal/library/schema.json` slide types (`showcase`, etc.) and existing fp frame in this deck.

**Sources used (VPS):**

- Brief v1.1: `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/brief/CTH-Estrategia-2027-brief-v1.1.pdf`
- Board report EN v9.2: `/opt/claude-files/Projects/Advisory-Board/06-pack-q4-2026/report/report-advisory-board-2026-en-v9.2.docx`
- Balance / strategy deck ES v1.3: `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/deck/Estrategia-2027-y-balance-2026-deck-v1.3.pdf`
- **CTH International 2027 draft:** searched `/opt/claude-files/Projects/` — **not found** (no invented content from it).

## Slide list (20 slides)

| # | Type | Title / focus | v2 change |
|---|------|----------------|-----------|
| 1 | cover | 2027 Strategy Brief | `chingaza.webp` hero + credit |
| 2 | contents | Agenda | Living Lab proof + 2026 balance wording |
| 3 | statement | Mission | — |
| 4 | ecosystem | Four pillars | Sub-lines per pillar; source line |
| 5 | title-bullets | Programs | EO/CLP 2026 `<details>`; `cacao.webp` |
| 6 | title-bullets | Growth | Split hero; gates bullet; MubOn P4G `<details>`; `cocora.webp` |
| 7 | data-table | Growth gates | — |
| 8 | chart-proof | Raise 6M → 20M | — |
| 9 | title-bullets | Datalab | 2026 showcase `<details>`; Mompox photo |
| 10 | showcase | **Mompox flood twin video** | **NEW** PR #199 assets |
| 11 | showcase | **Baviera air twin video** | **NEW** PR #198 assets |
| 12 | title-bullets | Nexus | REIN/Nexus 2026 `<details>`; data-first image |
| 13 | team-grid | Team / AI fleet | HR/Academy `[PENDIENTE]` details |
| 14 | chart-proof | Revenue bars | — |
| 15 | chart-proof | Radar toggle | — |
| 16 | chart-proof | Scenario sliders | Default baseline 340K unchanged |
| 17 | stat-band | 2026 / 2027 toggle | 2026 stat 93 profiles; expandable balance panel |
| 18 | data-table | Revenue map | — |
| 19 | title-bullets | Notes | International draft missing note; raise story line |
| 20 | closing | Thank you | — |

## Images (new / optimised)

See `image-credits.md`. Added webp heroes (≤~400 KB each at 1920w for legacy jpg sources): Mompox albarrada, datalab-data-first, baviera renders (PR decks). Slides reference `.webp`; originals kept under `assets/` for provenance.

## Videos

Copied from PR branches (`git fetch pull/199`, `pull/198`) into `assets/video/`:

| Asset | Source deck | MP4 size | WebM size |
|-------|-------------|----------|-----------|
| `mompox-gemelo-walkthrough.*` | `fluvia-mompox-2026-12` | 755 KB | 980 KB |
| `bolivar-gemelo-walkthrough.*` | `constructora-bolivar-airtwin-2026-12` | 2.0 MB | 2.9 MB |

All **&lt; 50 MB** — no transcode. Playback: `controls`, `preload="none"`, `muted`, `playsinline`, **no autoplay** (posters print in PDF).

## Build / lint / review

- `tools/reveal/build.sh cth-estrategia-2027` — exit 0 · **20 slides / 20 PDF pages**
- `CHROME_PATH=/usr/bin/chromium tools/reveal/lint.sh cth-estrategia-2027` — exit 0
- Review PNGs: `decks/cth-estrategia-2027/review/v2/slide-01.png` … `slide-20.png`, `contact-sheet.png` (PIL; `montage` not installed)
- Archive copy: `/opt/claude-files/Projects/Advisory-Board/07-deck-estrategia-2027/interactive-v2/`

## Not found / open items

- CTH International 2027 strategy draft file on VPS — fee-model check remains in Notes slide.
- `[PENDIENTE]` items retained wherever sources mark them (BDO audit, CLP metrics, Luma attendance, EO Otrosí, Nexus reconciliation, Academy LMS, HR transitions, risk matrix).

**Checker:** do not treat this report as PASS.

## Checker fix pass (2 Dec 2026 Hands — PR #210 conditional)

| Fix | Action |
|-----|--------|
| Unsourced stats | Removed **9 cities**, **105 country-prefix** breakdown, and **38 org / 6 confirmations** from slide copy (not in `SOURCES.md`; no corroborating row in repo). Retained sourced neighbours (MubOn 115/411,752/14,000/157; Nexus **478**; Datalab **3** datasets). |
| Nexus hero | Replaced `datalab-data-first.webp` (unsourced chart percentages) with `magdalena.webp` + credit from `image-credits.md`. |
| Split-hero layout (slides 5, 6, 9, 12) | Shorter hero crop (`max-height: 440px`); `overflow: visible` on figure so credits print; tighter head/bullet/details spacing in `estrategia-skin.css`. |
| Ecosystem subtitles | Explicit `.fp-ecosystem .fp-pillar-card .fp-card__text { font-size: 24px; }`; card min-height 440px. |

### Legacy assets (advisory)

Unreferenced by `index.html` / build output (kept on disk): `cacao.jpg`, `magdalena.jpg`, `chingaza.jpg`, `baviera-fachada.png`, `cocora.jpg` (webp variants used on slides where applicable). `datalab-data-first.webp` no longer on slides but retained under `assets/` for provenance.