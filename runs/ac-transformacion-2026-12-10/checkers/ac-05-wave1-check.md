# AC-05 — Wave 1 independent checker (fresh context)

**Checker:** Cloud Hands (maker ≠ checker) · **Date:** 10 Dec 2026 (America/Bogota)  
**Scope:** AC-02 (PR [#263](https://github.com/gideonblaauw-creator/cth-plugin/pull/263)), AC-03 (bot store + repo copy), AC-04 (PR [#264](https://github.com/gideonblaauw-creator/cth-plugin/pull/264))  
**Schema:** `origin/cursor/fb-07-accelerator-map-2897:nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json`  
**Inputs verified:** `/cursor/stores/bot/ac-transformacion-2026-12-10/inputs/*`, Granola `not_5vjkvorkl8u3js` spot-check vs AC-02 facts table.

**Checker did not** edit maker branches, merge PRs, or contact Miguel/Andrea.

---

## Executive verdict

| Run | Verdict | Wave 2 safe? |
|-----|---------|----------------|
| **AC-02** | **PASS** (content) · **FAIL** (`ac-02.knowledge.control.json` vs schema v5) | Yes — use content; fix control JSON on maker branch before merge |
| **AC-03** | **PASS** | Yes |
| **AC-04** | **PASS** (content) · **FAIL** (`ac-04.knowledge.control.json` vs schema v5) | Yes — use benchmark; fix control JSON on maker branch before merge |
| **Wave 1 gate** | **GO** — launch **AC-06**, **AC-07**, **AC-08** | Content and guardrails sufficient; schema fixes are merge hygiene, not research blockers |

---

## AC-01 locked decisions (audit matrix)

| Decision | Expected | AC-02 | AC-03 | AC-04 |
|----------|----------|-------|-------|-------|
| Canonical name **AC Transformación** | Yes | Yes (§ AC-01 table; body) | Yes (header, lessons) | Yes (title, options) |
| Pillar **Programs** / **workshop** | Yes | Yes (`ac-02.knowledge.control.json`) | Implicit (lessons for workshop) | Yes (control + body) |
| Brand **CTH** | Yes | `brand: cth` | CTH × AC × Air4U lessons | CleantechHUB / `cth` |
| ES external / EN internal | Yes | EN source pack + pre-read; flags PR #245 ES | EN report | EN report |
| Extend **PR #245** (no second deck) | Yes | Cited; pre-read says extend only | N/A | N/A |
| M1–M6 **internal only**, **[PENDIENTE]** answers | Yes | Full table; no invented commercial answers | N/A | M6 `[PENDIENTE]`; no CTH fees |
| No invented facts / legal entities | Yes | Andrea surname PENDIENTE; SIGRA flagged | Methodology limits stated | URLs verified; prices sourced or PENDIENTE |

---

## AC-02 audit (PR #263)

**Artifacts reviewed:** `AC-02-source-pack.md`, `AC-02-pre-read.md`, `ac-02.knowledge.control.json` @ `origin/cursor/ac-02-source-pack-preread-b85a`.

### Content — PASS

- Verified-facts table maps to Granola `not_5vjkvorkl8u3js` (two-phase model, Q1 1–3 clients air-only, sandbox 30–60d, workshop 25–30, Jan/Feb 2027 timing, charter deliverable).
- Gmail IDs `1a25b3732f4ebd51`, `1a24177300d7dfcf`, `1a20f91698a99801` cited consistently with batch inputs.
- M1–M6 reproduced as questions with **[PENDIENTE]** decisions only; USD 7,000 quoted as Miguel’s ask, contrasted with archive USD 4,000 without adopting either as agreed.
- Pre-read keeps M1–M6 off deck; three asks align with 3 Dec homework and workshop logistics.
- SOURCES manifest lists mounted input paths.

### Control JSON — FAIL (schema v5)

Required fields missing: `retrieval_date`, `assets` (array with `path`, `role`, `mime` per asset).  
`run_id` `AC-02` and enums otherwise align with ticket.

**Maker fix (AC-02 branch, not checker):** Add `retrieval_date: "2026-12-10"`, populate `assets[]` for the three output files (optional `sha256`), keep `schema_version: 5`.

---

## AC-03 audit (bot store + repo copy)

**Primary:** `/cursor/stores/bot/ac-transformacion-2026-12-10/AC-03-x-desk-research.md`  
**Repo copy (this PR):** `runs/ac-transformacion-2026-12-10/AC-03-x-desk-research.md`  
**SHA-256:** `5c1624fd583563cf05f3788ad32e5976ebe2e2bbcc6015d2d476dea2de09ad97`

### Content — PASS

| Criterion | Result |
|-----------|--------|
| ≥10 leading examples with real X URLs + dates | **17** core (9 LatAm L1–L9 + 8 global G1–G8); **29** distinct `https://x.com/...` links in file |
| LatAm + global split | Yes (§4, §5) |
| Per-example: who, format, deliverable, pricing, proof, cited posts | Yes for L1–L9, G1–G8 |
| Patterns | §6 (9 patterns) |
| 5 lessons for CTH × AC × Air4U | §7 |
| Limits / no invented pricing | §8; "Not publicly listed" discipline |

**Note:** Live X API spot-check (`get_posts_by_ids` on 3 sample IDs) was **blocked** (billing scope on this run). Verdict rests on structural audit and URL/date consistency in the report.

**No control JSON** required for AC-03 in this wave.

---

## AC-04 audit (PR #264)

**Artifacts reviewed:** `AC-04-packaging-benchmark.md`, `ac-04.knowledge.control.json` @ `origin/cursor/ac-04-packaging-benchmark-f662`.

### Content — PASS

| Criterion | Result |
|-----------|--------|
| ≥12 verified programmes with live URLs | **16** rows in §2 table |
| No fabricated CTH pricing | §4.3, §5 explicit; options unpriced |
| Gap analysis vs two-phase CTH × AC × Air4U model | §3 |
| 3 packaging options marked as proposals | §5 |
| Public prices only with source | COP/MXN/UF/€ where listed; else `[PENDIENTE — not public]` |

**Independent URL check (checker, 10 Dec 2026):** HTTP **200** for all **16** §2 URLs (HEAD/GET).

**Scope note:** Ticket text said merge AC-03 example list; this deliverable is a **parallel web benchmark** (different providers than AC-03 X corpus). Acceptable for Wave 2: richer packaging lens; crosswalk to AC-03 optional in AC-06/AC-07.

### Control JSON — FAIL (schema v5)

- Missing `retrieval_date`, `assets`.
- `run_id` value `ac-04` **fails** pattern `^[A-Z]{2,}-[0-9]{2,}$` (must be `AC-04`).

**Maker fix (AC-04 branch):** Rename run_id to `AC-04`, add `retrieval_date` and `assets[]` for benchmark + control files.

---

## Invented-facts / commercial scan

- No Andrea surname or legal entity invented (PENDIENTE throughout).
- SIGRA COP 92 M / Ortega flagged **[PENDIENTE]** (M5), not stated as verified.
- No CleantechHUB workshop fee invented in AC-04 options table.
- AC-03 does not present unsubstantiated CTH commercial terms.

---

## Fix list for makers (do not block Wave 2)

1. **AC-02 branch:** Patch `ac-02.knowledge.control.json` to schema v5 (`retrieval_date`, `assets`).
2. **AC-04 branch:** Patch `ac-04.knowledge.control.json` (`run_id: "AC-04"`, `retrieval_date`, `assets`).
3. **Optional:** Add AC-03 ↔ AC-04 cross-reference table in Wave 2 desk brief (AC-06).

---

## Checker outputs

| File | Role |
|------|------|
| `runs/ac-transformacion-2026-12-10/checkers/ac-05-wave1-check.md` | This report |
| `runs/ac-transformacion-2026-12-10/checkers/ac-05.checker.json` | Machine-readable verdicts |
| `runs/ac-transformacion-2026-12-10/AC-03-x-desk-research.md` | Verbatim AC-03 for Wave 2 cite |

*Internal only · Awaiting Gideon's approval before any external distribution of checker conclusions.*