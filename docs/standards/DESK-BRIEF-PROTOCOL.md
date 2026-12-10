# CleantechHUB Desk Brief Protocol

**Status:** Canonical (Gideon lock, 10 Dec 2026)  
**Applies to:** Every new and existing CleantechHUB **Desk Brief** PDF (internal / partner-review). Cloud Hands, Desks, and Workbenches must follow this protocol when creating or refreshing a desk brief HTML → PDF.

**Reference implementation:** `runs/ac-transformacion-2026-12-10/` — `AC_Transformacion_Desk_Brief.html`, `export-desk-brief-pdf.py`, `AC-06-AC-Transformacion-Desk-Brief.pdf`.

**Brand authority:** Manual de Marca CleantechHUB (Jan 2024). Letterhead masters live on the VPS (`/opt/claude-files/Projects/CTH-Brand/letterhead/`); copies for repo runs go under `brand-assets/` beside the HTML.

---

## 1. Deliverables

| Artifact | Naming | Role |
|----------|--------|------|
| HTML source | `*_Desk_Brief.html` or `<desk>-desk-brief.html` | Primary editable source |
| Markdown (optional) | `*_Desk_Brief.md` | Long-form notes; not the print master |
| PDF | `<RUN-ID>-<Desk>-Desk-Brief.pdf` (A4 portrait) | Partner-review / internal PDF |
| Page PNGs | `pdftoppm -png -r 150` on every page | Mandatory visual QA evidence |
| Export script | `export-desk-brief-pdf.py` | Pillow band crop + Playwright PDF |
| Control JSON | `*.asset.control.json` per harness run | Hashes + `RUN-FILE-SCHEMA` v5 |

---

## 2. Letterhead bands (Pillow crop)

Full-page letterhead PNGs are **1275×1650**. Artwork occupies only top/bottom strips. **Never** place uncropped full-page images in the header/footer slots.

Run crops on every export (see `export-desk-brief-pdf.py`):

| Output | Source | Crop box `(left, upper, right, lower)` |
|--------|--------|----------------------------------------|
| `CTH_header_band.png` | `CTH_header.png` | `(0, 0, 1275, 290)` |
| `CTH_footer_band.png` | `CTH_footer.png` | `(0, 1595, 1275, 1650)` |

Store bands in `brand-assets/` next to the HTML. Render **edge-to-edge** at **210mm** width (`left: 0`), fixed header **48mm** tall, fixed footer **10mm** tall.

---

## 3. A4 layout (margins)

| Zone | Size | Notes |
|------|------|--------|
| Page | 210mm × 297mm | A4 portrait |
| Header band | 210mm × 48mm | Fixed; full width |
| Footer band | 210mm × 10mm | Fixed; full width |
| Top body clearance | **54mm** | `page-shell` `<thead>` `.header-spacer` (repeats every page) |
| Bottom body clearance | **18mm** | `page-shell` `<tfoot>` `.footer-spacer` (repeats every page) |
| Left / right body margin | **20mm** each | `.page-content` horizontal padding |
| Content column | **170mm** | Centered on 210mm (`box-sizing: border-box` on `.page-content`) |

Playwright PDF: `margin: 0` on all sides; clearance comes from the shell table, not from conflicting `@page` margins alone.

### `page-shell` pattern (required)

```html
<table class="page-shell">
  <thead><tr><td class="header-spacer"></td></tr></thead>
  <tbody><tr><td class="page-content">…entire brief…</td></tr></tbody>
  <tfoot><tr><td class="footer-spacer"></td></tr></tfoot>
</table>
```

- Fixed `.letterhead-header` / `.letterhead-footer` **outside** the table (full-width bands).
- **One** `<tbody><tr><td>` for all body copy (do not split into multiple body rows — Chromium may paginate blank pages).
- `@page { size: A4 portrait; margin: 0; }`
- In print: `.page-shell thead/tfoot { display: table-header-group / table-footer-group; }`
- In print: nested `.data-table thead { display: table-row-group; }` so data table headers do not repeat under the wave on page 2+.

### CSS tokens (copy into every desk brief HTML)

```css
:root {
  --page-width: 210mm;
  --margin-h: 20mm;
  --content-width: 170mm;
  /* Manual de Marca Jan 2024 */
  --cth-deep-blue: #0C498A;
  --cth-light-cyan: #B2EEFA;
  --cth-soft-green: #9DC384;
  --cth-deep-green: #669348;
  --cth-sky-blue: #69B5FA;
  --cth-white: #FFFFFF;
  --cth-body: #1A2332;
  --cth-muted: #334155;
}
.page-content {
  box-sizing: border-box;
  width: var(--page-width);
  padding-left: var(--margin-h);
  padding-right: var(--margin-h);
}
```

---

## 4. Typography and palette

- **Font:** Open Sans only (Google Fonts or embedded woff2 for offline print).
- **Colors:** Use **only** the five brand hues above plus white and body neutrals `#1A2332` / `#334155`. No legacy CTH green (`#2D6A4F`) or REIN palette on desk briefs.
- **CleantechHUB** wordmark spelling per brand rules.

---

## 5. Partner-safe content

Desk brief PDFs are **partner-review safe** unless marked otherwise:

- No GitHub URLs, Monday.com URLs, or internal run codes (`bc-`, `ORC-`, etc.).
- No draft fee figures unless explicitly approved; use **Fees to be determined with Andrea** (or desk-appropriate contact) / *Honorarios por definir con Andrea* when fees are open.
- Strip stakeholder rows the desk policy excludes (e.g. third-party contacts not owned by the desk).
- Mark internal-only items clearly; default banner: partner-review draft, not for external send until Gideon approval.

---

## 6. Print robustness

Apply `break-inside: avoid; page-break-inside: avoid;` to:

- `tr`, `li`, `.callout`, `.card`, and small `.section-block` wrappers (contacts + fees blocks).

Use class `data-table` for content tables (not `page-shell`). Table headers inside data tables use `display: table-header-group` on screen; **disable repeat in print** (see §3).

---

## 7. Export workflow

1. `python3 export-desk-brief-pdf.py` (crop bands, then Playwright A4 PDF, `print_background: true`, `prefer_css_page_size: true`).
2. `pdftoppm -png -r 150 <pdf> <prefix>` — export **every** page.
3. Complete the visual QA checklist (§8); fix HTML and re-export until pass.
4. Update `*.asset.control.json` SHA-256 hashes; `python3 -m jsonschema -i <control> nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json`.

Dependencies: `Pillow`, `playwright` + Chromium (install on demand per `skills/html-to-pdf/SKILL.md`).

---

## 8. Mandatory visual PNG QA checklist

Inspect **every** page PNG before marking the ticket done:

| Check | Pass criterion |
|-------|----------------|
| Header band | Full-width wave + logo; edge-to-edge; not postage-stamp scaled |
| Footer band | Full-width color bar; edge-to-edge |
| Top clearance | No title, banner, callout, or `<h2>` hidden under the header wave |
| Horizontal margins | **20mm** white space left and right on pill banner, title, callouts, tables, lists |
| Bottom clearance | No rows or bullets clipped by footer bar |
| Page 1 | Full title, subtitle, intro callout visible below wave |
| Continuation pages | Section headings and fee callouts visible below wave (page 2+ spot check) |
| Sanitization | No forbidden URLs/codes; fee language per desk policy |

Save QA PNGs under `/opt/cursor/artifacts/` for Cloud Hands evidence and PR attachments.

---

## 9. Retrofit existing desks

When refreshing any legacy desk brief:

1. Read this protocol end-to-end.
2. Rebuild HTML using the `page-shell` + band crop pattern and **20mm** horizontal margins.
3. Re-run export + full-page PNG QA.
4. Link the PDF/HTML paths from the desk profile or fleet registry draft as today’s practice already does for AC-06.

---

## 10. Related docs

- `nightly-lanes/standards/README.md` — standards index  
- `skills/html-to-pdf/SKILL.md` — Playwright PDF fallback patterns  
- `skills/desks-workbenches-hands-tickets/SKILL.md` — official letterhead source path  
- `skills/cleantechhub-brand/SKILL.md` — general brand (desk briefs use Manual de Marca Jan 2024 palette in §4, not legacy green tokens)