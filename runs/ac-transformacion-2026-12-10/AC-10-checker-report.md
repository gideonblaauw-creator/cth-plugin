# AC-10 — Independent checker report (AC-07 Workshop Handbook)

**Checker:** AC-10 (maker ≠ checker) · **Date:** 10 Dec 2026 (UTC)  
**Maker run:** AC-07 · **Maker branch:** `origin/cursor/ac-07-workshop-handbook-f814` · **PR:** [#268](https://github.com/gideonblaauw-creator/cth-plugin/pull/268)  
**Schema:** `origin/cursor/fb-07-accelerator-map-2897:nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json`  
**Audit scope:** Four deliverables under `runs/ac-transformacion-2026-12-10/` on the AC-07 branch (checked out to `/tmp/ac-07-audit/` for hashing, `jsonschema`, and `pdftotext`).

**Checker did not** edit the AC-07 maker branch, merge PR #268, or contact partners.

---

## Executive verdict

| Item | Result |
|------|--------|
| **AC-07 deliverables** | **PASS** |
| **Commercial / M1–M6 guardrail (ES MD + PDF)** | **PASS** (zero internal numbers or question codes leaked) |
| **Recommendation** | PR #268 content is checker-approved for Gideon HITL; no AC-07 rework required from AC-10 |

---

## Verification table

| Check | Method / evidence | Result |
|-------|-------------------|--------|
| Control JSON vs schema v5 | `python3 -m jsonschema -i ac-07.asset.control.json RUN-FILE-SCHEMA.v5.json` | **exit 0** |
| `retrieval_date` | Field present in control JSON | **`2026-12-10`** |
| `assets[].role` | All entries `primary` \| `control` \| `support` | **PASS** (2× primary, 1× support, 1× control) |
| SHA256 `AC-07-Workshop-Handbook-ES.md` | Recomputed vs control JSON | **MATCH** `fcf1398a4c5d3ab4ab4a66367d69fc80bcad132cfa67e7eb740e45c682fbbdb6` |
| SHA256 `AC-07-Workshop-Handbook-ES.pdf` | Recomputed vs control JSON | **MATCH** `8c0de135d510a9ca2d7df93c29e534088cbf42021f94300a30a5224d48a01544` |
| SHA256 `AC-07-Summary-EN.md` | Recomputed vs control JSON | **MATCH** `8a498e8789cd0eafd88a9b84e9e69f91c560e058fe766c387af8f40e48eec241` |
| ES handbook language | Full read `AC-07-Workshop-Handbook-ES.md` (354 lines) | **PASS** — Spanish throughout; acceptable EN loanwords (e.g. *Sustainability Charter*, *sandbox*, *office hours*) |
| Canonical name **AC Transformación** | Grep / read | **PASS** — §1.3, §2 table, RACI, agenda |
| Two-phase model (Fase 1 CTH Datalab + Air4U → Fase 2 AC Transformación → Carta) | §1.1, §2, §3 | **PASS** |
| 4 h executive agenda | §6 table (09:00–12:45 blocks) | **PASS** |
| Convocatoria ≥2 weeks | §10.1 T−14 | **PASS** |
| RACI | §5 macro + §5.1 data template | **PASS** |
| KPIs | §11 table | **PASS** |
| AC-03 lessons (5) | §12 | **PASS** |
| AC-04 packaging A/B/C, no invented CTH prices | §13, §10.4 price line | **PASS** |
| `[PENDIENTE]` honesty | 31 markers in ES MD + §14 checklist + control `pendiente[]` | **PASS** |
| PDF page count | `pdfinfo` | **11 pages** |
| PDF draft banner | `pdftotext` head | **PASS** — `BORRADOR — Awaiting Gideon's approval` visible |
| PDF clean print (no `file://`) | `pdftotext` + `strings` on PDF | **PASS** — no `file://` in body or strings |
| PDF readable text | `pdftotext` → 844 lines / 2305 words | **PASS** |
| M1–M6 / USD 7k/4k / SIGRA / numeric commercial leak | Strict grep on MD + PDF text (see §Guardrail) | **PASS** |
| EN summary (1-page brief for Gideon) | `AC-07-Summary-EN.md` (478 words, 62 lines) | **PASS** — aligns with ES spine; **DRAFT** gate stated |

---

## Content audit notes (AC-07)

### `AC-07-Workshop-Handbook-ES.md`

- **Purpose / model:** §1.1–§1.3 and §2 state the **two-phase** programme, **Carta de Sostenibilidad**, and canonical **AC Transformación** (historical «AC Consultores» note).
- **Operational depth:** Participant ICP (§4), facilitation team (§4.2), table kits (§7), charter outline (§8), pre-work (§9), and **11 Dec** decision checklist (§14) match Wave 1 inputs (Granola `not_5vjkvorkl8u3js`, AM-05, AC-02/03/04 citations in SOURCES).
- **Out-of-scope commercial terms:** §1.2 lists prices, commissions, IVA, and payment splits as **excluded** from the external handbook — generic only, no internal figures.
- **Packaging:** §13 options **A / B / C** mirror AC-04; §10.4 and §14.7 keep participant pricing **[PENDIENTE]** with explicit “sin cifras CTH”.

### `AC-07-Workshop-Handbook-ES.pdf`

- Generated via HeadlessChrome/Skia; title metadata includes **BORRADOR**.
- Text layer matches MD structure (sections 1–15, SOURCES, brand footer). Table extraction shows normal line-wrap in SOURCES (not a print defect).

### `AC-07-Summary-EN.md`

- Executive mirror of ES: two-phase spine, timing, RACI split, 4 h agenda reference, five lessons, packaging **B** default, open items for 11 Dec.
- Documents guardrail intent (M1–M6 absent from ES handbook) — **EN summary is not in the external ES guardrail scope**.

### `ac-07.asset.control.json`

- `schema_version: 5`, `run_type: asset`, `checker: AC-10`, `pendiente[]` lists 11 open decisions consistent with handbook §14.

---

## HARD GUARDRAIL — commercial / M1–M6 zero-leak

**Scope:** `AC-07-Workshop-Handbook-ES.md` and PDF text from `pdftotext` only.

**Strict patterns** (no hits):

```text
\bM[1-6]\b | USD 7 | 7,000 | 7000 | 4,000 | 4000 | \b7k\b | \b4k\b | 92M | SIGRA | Rozo
```

**Allowed generic mention (not a leak):**

- ES MD line **24** / PDF line **29**: §1.2 excludes “Precios, comisiones, impuestos (IVA)…” from the external document — no amounts, no Miguel question codes.

**Note:** Naive `grep -i IVA` also matches substrings inside Spanish words (*narrativa*, *medio*, *ilustrativa*). Those are **false positives**; strict IVA/comisión checks are limited to the §1.2 out-of-scope bullet above.

---

## Defects

None. **No FIX-REQUIRED items.**

---

## Commands log (reproducible)

```bash
git fetch origin
git show origin/cursor/ac-07-workshop-handbook-f814:runs/ac-transformacion-2026-12-10/... > /tmp/ac-07-audit/...
python3 -m jsonschema -i ac-07.asset.control.json RUN-FILE-SCHEMA.v5.json  # exit 0
sha256sum AC-07-Workshop-Handbook-ES.md AC-07-Workshop-Handbook-ES.pdf AC-07-Summary-EN.md
pdfinfo AC-07-Workshop-Handbook-ES.pdf   # Pages: 11
pdftotext AC-07-Workshop-Handbook-ES.pdf - | head
```

---

*CleantechHUB · AC-10 checker · Fresh context off `main`*