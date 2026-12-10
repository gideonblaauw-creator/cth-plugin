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
| Left / right body margin | **20mm** each | Inner **`.content-wrap`** (never padding on `td` alone) |
| Content column | **170mm** | `.content-wrap { width: 170mm; margin: 0 auto; }` inside full-width `td.page-content` |

Playwright PDF: `margin: 0` on all sides; clearance comes from the shell table, not from conflicting `@page` margins alone.

### `page-shell` pattern (required)

```html
<table class="page-shell">
  <thead><tr><td class="header-spacer"></td></tr></thead>
  <tbody><tr><td class="page-content"><div class="content-wrap">…entire brief…</div></td></tr></tbody>
  <tfoot><tr><td class="footer-spacer"></td></tr></tfoot>
</table>
```

- Fixed `.letterhead-header` / `.letterhead-footer` **outside** the table (full-width bands).
- **One** `<tbody><tr><td>` for all body copy (do not split into multiple body rows — Chromium may paginate blank pages).
- `@page { size: A4 portrait; margin: 0; }`
- In print: `.page-shell thead/tfoot { display: table-header-group / table-footer-group; }`
- In print: nested `.data-table thead { display: table-row-group; }` so data table headers do not repeat under the wave on page 2+.

**Why `.content-wrap` is mandatory:** `.page-shell td { padding: 0; }` outranks `.page-content` padding in Chromium print — horizontal padding on the `td` is silently zeroed. Wrap all body nodes in `<div class="content-wrap">` with a **170mm** centered column; keep `td.page-content` at **210mm** with **no** horizontal padding.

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
.page-shell td.page-content {
  padding: 0;
  width: var(--page-width);
}
.content-wrap {
  width: var(--content-width);
  max-width: var(--content-width);
  margin-left: auto;
  margin-right: auto;
  box-sizing: border-box;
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

1. `python3 export-desk-brief-pdf.py` (crop bands, Playwright A4 PDF, `pdftoppm` at 150 DPI, then **programmatic margin check** — AC-06 reference run bundles this).
2. Or manually: `pdftoppm -png -r 150 <pdf> <prefix>` then `python3 verify-desk-brief-margins.py page*.png`.
3. Complete the visual + programmatic QA (§8); fix HTML and re-export until both pass.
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

### Programmatic white-margin check (required)

On each page PNG (~1240px wide at 150 DPI), in the body band **`y = 320..1550`**, every pixel in the left gutter **`x = 0..100`** and right gutter **`x = width-100..width`** must be white (`R,G,B >= 250`). Copy `runs/ac-transformacion-2026-12-10/verify-desk-brief-margins.py` or call it from your export script.

```bash
python3 verify-desk-brief-margins.py AC-06-AC-Transformacion-Desk-Brief-page{1,2,3}.png
```

Report **min** and **max** non-white `x` in the body band in the ticket / PR summary. **FAIL** if margin gutters are not pure white or if PDF byte size unchanged after a margin CSS fix (stale export).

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