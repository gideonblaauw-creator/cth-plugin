# AM10-07 — Independent checker report

**Ticket:** AM10-07 (checker)  
**Branch:** `cursor/am10-07-institutional-access-map-277f`  
**PR:** #286 (draft; not merged)  
**Date:** 2026-12-10  
**Checker:** Cloud Hands (maker ≠ checker audit)

## VERDICT: FAIL

One blocking sourcing defect; several non-blocking hygiene notes for desk/maker.

---

## Checklist results

| # | Check | Result | Notes |
|---|--------|--------|--------|
| 1 | File presence & path scope | **PASS** | `git diff --name-only origin/main...HEAD` lists exactly three paths under `drafts/cee-externado/2026-12-10/AM10-07/`. |
| 2 | Schema v5 (`asset.control.json`) | **PASS** | Valid JSON (`jq empty`); `control_version`, `pillar: "programs"`, `audience: "internal"`, `brand.standard: "CTH"`, `maker.model: "composer-2.5"`, `status: "made"`, `run_type: "research"` present. |
| 3 | Read budget ≤ 15 pages | **PASS** | `SOURCES.md` states cap 15, total **15**, with explicit sum `1+1+1+2+1+2+1+1+1+1+1+1 = 15`. |
| 4 | Sourcing & `[PENDIENTE]` hygiene | **FAIL** | See blocking defect below. Meeting claims largely tagged `[Meeting-stated, 9 Dec 2026]`; scheduling owner `[PENDIENTE]` at line 119. |
| 5 | Hard exclusion (Ortega) | **PASS** | Zero matches for `Ortega` / `Andrés Ortega` under AM10-07. |
| 6 | Substantive completeness | **PASS** | All five institutions covered; guarantor + TRL+BRL+CRL+SRL positioning; joint APC+iNNpulsa meeting plus sequenced fallback. |
| 7 | Conv 55 money figures | **PASS** | Body cites **$50.000 millones** per macroproject (line 51); mapped to **S06** in `SOURCES.md`. **$500.000.000.000** pool appears only in `SOURCES.md` (not in body). |

---

## Blocking defect

| ID | Location | Issue | Required fix |
|----|----------|--------|----------------|
| **B1** | `AM10-07-institutional-access-map.md` **line 92** | Quantified claim **"Nine RAPs"** is not listed in `SOURCES.md` § "Numbers cited in AM10-07 → source row" and is not tagged `[Meeting-stated]`. Ticket requires every number in the map to map to a specific source row (or meeting trace). | Add a mapping row (e.g. **S04** or new source read within budget) or rephrase/remove the count; or tag as `[Meeting-stated]` with S01/S02 if meeting-only. |

---

## Non-blocking issues

| ID | Location | Issue |
|----|----------|--------|
| **N1** | Map **line 51** | **Convocatoria 49** TRL **≥7** / **≥5** stated as fact; `SOURCES.md` row notes Conv 49 was **not separately loaded** (budget). Consider inline caveat or `[Meeting-stated]` where comparative only. |
| **N2** | Map **line 79** | Program names attributed to `[iNNpulsa public comms]` without **S11/S12** IDs in body (ledger has those sources). |
| **N3** | Map **line 84** | **10–15 ventures** pilot scale has no ledger row (likely internal planning; clarify if desk wants all integers mapped). |
| **N4** | Map **line 40** | Public inbox `servicioalciudadano@dnp.gov.co` is marked `[PENDIENTE — no verified relationship]` — acceptable hygiene. |

---

## Checker actions

- Did **not** edit maker deliverable files (`AM10-07-institutional-access-map.md`, `SOURCES.md`, `asset.control.json`).
- Did **not** merge PR #286.
- Added this report only.