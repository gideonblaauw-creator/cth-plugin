# FB-14 — Independent checker report (maker ≠ checker)

**Checker:** Cloud Hands FB-14 (fresh context; not FB-08 maker)  
**Checked:** 2026-12-10 (UTC)  
**Maker run:** FB-08 · PR [#259](https://github.com/gideonblaauw-creator/cth-plugin/pull/259) · branch `cursor/fb-08-fibra-handbook-6b78`  
**Inputs:** Verified pack `/cursor/stores/bot/fibra-2026-12-10/inputs/` (`MANIFEST.sha256`)  
**Schema reference:** `nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json` on branch `cursor/fb-07-accelerator-map-2897`

**Context notes (per desk):** `FB-01` (Fri 09:30 invite to `k@pvblic.org`) **DONE**; `FB-18` pre-read email **skipped** per Gideon.

---

## Overall verdict: **FAIL**

| Layer | Verdict | Notes |
|-------|---------|-------|
| Handbook content (`FIBRA-Handbook.md` + PDF) | **PASS** | v3b figures, guardrails, citations, HITL, REIN brand — see checklist below. |
| Control file (`fb-08.asset.control.json`) | **FAIL** | Does not validate RUN-FILE-SCHEMA v5; self-`sha256` mismatch. |
| **Release gate (FB-08)** | **FAIL** | Blocked until maker patches control JSON on FB-08 branch (checker does not edit maker branch). |

---

## FB-08 — FIBRA Handbook — content checklist

### 1. Canonical REIN v3b figures only — **PASS**

Verified against `REIN-FIBRA-factsheet-valentina-2026-11-26-v3b.pdf` (sha256 `39dae00b…` matches `MANIFEST.sha256` and control `canonical_external_figures`).

| Metric | Handbook (§8.2, Appendix D) | Status |
|--------|-------------------------------|--------|
| Capital mobilised | US$42.2M, 2021–2026 | OK |
| Deals / ventures | 23 deals, 13 ventures (+ v3b print “21 deals” typo noted §8.2, §12) | OK |
| CO₂e | ~125,000 t/yr central; up to 4.3M t lifetime (central ~2.6M t) | OK |
| Green jobs | ~1,000 (range 800–1,400) | OK |
| Hubs | 5 | OK |
| Participants | ~1,400 (1,550 floor flagged **[PENDIENTE]**) | OK |

**Unguarded legacy scan (MD + full PDF text):** no unguarded **US$33M / v2**, **5M+ t CO₂**, or **1,500+ jobs** claims. Forbidden strings appear only in **Never use / ND-1 do-not** columns (guarded).

### 2. Brand (REIN + CleantechHUB credit) — **PASS** (minor PDF nits)

- Control: `pillar` **others**, `brand` **REIN**, rendered asset credit **REIN Hubs with CleantechHUB**.
- PDF (20 pages, A4, 764,571 bytes): REIN green header block, orange rule, **REIN Hubs · in partnership with CleantechHUB · PVBLIC Foundation**; footer **REIN Hubs · PVBLIC × CleantechHUB**; palette consistent with `rein-hubs-brand-SKILL.md` inputs pack.
- **Draft / HITL:** top gray banner and status rows state **Awaiting Gideon's approval** (pages 1, 20).
- Tables render without broken layout on spot-checked pages (1, 2, 8, 12, 20); `[PENDIENTE]` visible where expected in PDF extract.

### 3. Sources, citations, `[PENDIENTE]` hygiene — **PASS**

- No invented forward FIBRA budgets/ROI; Kerry 16 Nov projections explicitly **[PENDIENTE]**.
- Sponsor tiers cite Oct 2026 invitation HTML as **stale design reference** with **Supporting Partner** rename — not presented as locked FIBRA fees.
- SOURCES table (18 rows) uses upstream PR paths, v3b PDF, inputs filenames, and live URLs; preview deck marked **[PENDIENTE: availability]**.
- No private emails pasted; lead counts without exporting Monday PII.

### 4. `fb-08.asset.control.json` — RUN-FILE-SCHEMA v5 — **FAIL**

Validated with `jsonschema` against v5 schema from FB-07 branch:

| Issue | Severity | Detail |
|-------|----------|--------|
| Missing `retrieval_date` | **blocker** | Required property absent (`created_at` is not a substitute). |
| Invalid `assets[1].role` | **blocker** | Value `rendered`; enum allows `primary` \| `control` \| `support` only. |
| Control asset `sha256` | **blocker** | Listed `75b01598…`; actual file on branch hashes `0f88ea1b…`. MD/PDF hashes **match** control entries. |

### 5. Operational context — **noted**

- FB-01 invite complete; FB-18 pre-read skipped per Gideon (no check required).

---

## Blockers (must fix on FB-08 branch)

1. Add `retrieval_date`: `"2026-12-10"` (or asset retrieval date) to `fb-08.asset.control.json`.
2. Change PDF asset `role` from `rendered` to `support` (or schema-approved role) and keep `kind`/`mime` as metadata.
3. Recompute and update `assets[2].sha256` for the control file after edits (or remove self-referential hash if lane standard excludes it).

---

## Minor defects (handbook / PDF — fix before external send)

| Sev | Location | Issue |
|-----|----------|--------|
| minor | PDF footer (all pages) | Chrome print footer exposes local `file:///…/FIBRA-Handbook-print.html` path — strip before external PDF. |
| minor | §8.2, §12 | ~1,400 vs 1,550 participants remains **[PENDIENTE]** — expected for draft. |
| minor | §8.2, §12 | v3b PDF “21 deals” typo documented; ensure spoken/external copy uses **23**. |
| minor | §5 | Oct **USD 50,000 / 25,000** tiers from Founding Partner HTML — ensure partner-facing refresh drops **Founding** label. |
| minor | `fb-08.asset.control.json` | `checker` field still says **Hands X (FB-13)**; update when FB-14 gate clears. |
| minor | Appendix C / §12 row 1 | Kerry on invite marked **[PENDIENTE]** while FB-01 marked done — reconcile wording to “confirm on call”. |

---

## Verification performed

- `git fetch` maker branch; read-only export of `FIBRA-Handbook.md`, `.pdf`, `fb-08.asset.control.json`.
- `sha256sum` on MD/PDF vs control `assets`.
- Full-text PDF extract (`pypdf`): 20 pages; guardrail string context review.
- `pdfinfo` + `pdftoppm` pages 1–2, 8 → `/opt/cursor/artifacts/fibra-handbook-p*.png`.
- v3b PDF sha256 vs inputs `MANIFEST.sha256`.

---

*Checker artifact only — does not modify FB-08 maker branch.*