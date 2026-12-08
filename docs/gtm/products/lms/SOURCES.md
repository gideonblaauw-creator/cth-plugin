# LMS product pages — sources (P3-23 J8)

Draft maker run 8 Dec 2026. Figures on the sheets come only from the files listed below or from public URLs. Gaps are listed under `[POR CONFIRMAR]`; they do not appear on the HTML sheets.

## Image provenance

| Asset | Provenance |
| --- | --- |
| `img/hero-03.jpg` | GreenTec project one-pagers v4.1 baseline (`baseline/img/hero-03.jpg`). Abstract texture; no people (per ticket §3). |
| `img/logo-white.png` | Baseline v4.1 CTH logo (white). |
| `img/logo.png` | Baseline v4.1 CTH logo (not used on sheets; copied for asset parity). |
| `img/rein-logo.png` | Baseline v4.1 REIN logo. |
| `assets/onepager.css` | Copied from baseline v4.1 `assets/onepager.css`. |
| `assets/fonts/OpenSans-*.ttf` | Google Fonts Open Sans (local copy for PDF embedding). |

## Product sources

| Claim on sheet | Source | Label |
| --- | --- | --- |
| LMS hosted on Moodle; live academy portal | https://academy.cleantechhub.net/ (ticket §4, HTTP 200) | source |
| Course «De la huella de carbono a la acción climática»: 24 h, nivel complementaria, 80 % approval, learning outcomes, GHG Protocol, ISO 14064-1/14067, CarbonBox | Text extract `src/pdfs/lms-huella.txt` (from VPS sheet `cth-academy-huella-carbono-sheet_2025-10-08.pdf`) | source |
| Course «El ABC del Emprendimiento Climático»: 4 h, 1 month access, nivel complementaria, 80 % approval, three units, learning outcomes | Text extract `src/pdfs/lms-abc.txt` (from VPS sheet `cth-academy-abc-emprendimiento-sheet_2025-11-22.pdf`) | source |
| Platform label «LMS (Moodle)» | Ticket §4 LMS row + live portal | inference |
| Copy that REIN sheet targets REIN ecosystem entrepreneurs | Ticket REIN variant brief; no separate LMS brief for REIN | inference |

## Figures on stat tiles

| Tile | Value | Source file / line |
| --- | --- | --- |
| Duration huella | 24 h | `lms-huella.txt` — Duración: 24 horas |
| Duration ABC | 4 h | `lms-abc.txt` — Duración: 4 horas |
| Certification threshold | 80 % | Both extracts — criterio de aprobación |
| Access ABC | 1 mes | `lms-abc.txt` — Tiempo de acceso al curso: 1 mes |

## Links strip

| URL | Purpose |
| --- | --- |
| https://academy.cleantechhub.net/ | Live LMS portal (ticket §4) |
| https://cleantechhub.net/ | CTH variant only — foundation site |
| https://www.pvblic.org/rein-hubs/ | REIN variant — programme page |
| https://ghgprotocol.org/ | Named in huella course extract (methodology reference) |

## `[POR CONFIRMAR]`

- Total number of published courses on academy.cleantechhub.net (login required; ticket §4).
- Whether huella course has a published access window (not in text extract).
- Course completeness and enrollment figures for 2026.
- Whether page language should stay Spanish only or add English (open for Gideon walkthrough).
- Partner logos shown on original PDF sheets («Con la contribución de» / «Con el apoyo de») — text in extracts is incomplete; not shown on sheets.

## Excluded sources (per ticket)

- UNALM LMS proposal with prices.
- Full PDF binaries over read budget (only staged `.txt` extracts used).