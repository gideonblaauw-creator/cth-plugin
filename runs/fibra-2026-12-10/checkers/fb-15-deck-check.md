# FB-15 — Independent checker (maker ≠ checker) · FIBRA deck FB-10

**Checker:** Cloud Hands FB-15 (fresh context)  
**Maker audited:** Cloud Hands FB-10 · PR #261 · branch `cursor/fibra-fb10-deck-build-32f0`  
**Audited commit:** `459e67ca72f383e5ac539eeb1bbda0bb6c5e1bb2`  
**Inputs pack (verified):** `/cursor/stores/bot/fibra-2026-12-10/inputs/`  
**Date:** 2026-12-10 (UTC)

## Verdict: **FAIL**

Deck **content, brand, slide geometry, and canonical REIN v3b figures** meet the call checklist. **`fb-10.asset.control.json` does not pass RUN-FILE-SCHEMA v5** — repair on FB-10 before treating the run file as authoritative.

---

## Scope audited

| Artifact | Path |
| --- | --- |
| HTML deck | `decks/fibra-2026-12-11/index.html` |
| PDF | `decks/fibra-2026-12-11/fibra-2026-12-11.pdf` |
| Outline | `decks/fibra-2026-12-11/deck.yaml` |
| Control run file | `decks/fibra-2026-12-11/fb-10.asset.control.json` |

Supporting reads: `deck-meta.json`, `assets/rein-fibra-skin.css`, `SOURCES.md` (for control sha256 cross-check only).

---

## 1. Canonical REIN v3b figures — **PASS**

**Visible deck / PDF (customer-facing):**

- US$42.2M, 23 deals · 13 ventures, Up to 4.3M t CO₂e, ~1,000 green jobs on stat-band slide 3.
- 5 hubs and ~1,400 participants appear in **speaker notes** only (stat-band), consistent with v3b guardrails.
- No unguarded **US$33M**, **5M+ t CO₂**, or **1,500+ jobs** in HTML body or PDF extracted text.

**Guarded references (not blockers):**

- Speaker notes explicitly forbid 5M+ t CO₂, 1,500+ jobs, and 25 Nov US$33M.
- Slide 11 / PDF p.11 lists **$30M / $23M / $15M** only inside the internal decision bullet *“v3b only — replace … variants”* (retired PVBLIC set), not as asserted REIN proof.

**Cross-check inputs:**

- Lead counts 29 / 22 / 10 / **61 total** match `FIBRA_Leads_v2.csv` Tier column (verified inputs pack).

**21-deal PDF typo:** Called out in outline notes and speaker notes; deck correctly shows **23 deals** on slide 3.

---

## 2. Brand, layout, 12 slides — **PASS**

| Check | Result |
| --- | --- |
| REIN primary identity | Wordmark **REIN Hubs** + **with CleantechHUB** on cover and footer credit (`rein-fibra-skin.css`, `deck-meta.json` `pillar: "others"`, `brand: "REIN"`) |
| Slide count | 12 `<section>` elements in `index.html`; PDF **12** pages (`pypdf`) |
| Overflow / clipping | `tools/reveal/lib/overflow-check.mjs` → `overflowSlides: []` (after dist build at audit time) |
| Lint | `tools/reveal/lint.sh fibra-2026-12-11` → **lint OK** (dist present) |

Visual spot-check (cover + stat-band): REIN-forward layout with CleantechHUB credit; stat tiles readable.

---

## 3. RUN-FILE-SCHEMA v5 — `fb-10.asset.control.json` — **FAIL**

Validated against ticket rules: `retrieval_date` on assets, `role` ∈ `primary|control|support`, sha256 match for hashed assets.

### Blockers

1. **Invalid `role` values** on six assets: `print`, `source-outline`, `brand`, `meta`, `sources` (not in enum `primary|control|support`).
2. **Missing `retrieval_date`** on all seven `assets[]` entries (including `primary` and `control`).
3. **`SOURCES.md` sha256 drift:** recorded `9c76173aeaefb8e40114491cdb2f5a7d9a9f855f2bf13a3e72a2bd3ade4e87d9`; file at audited commit is `ee9626a67d17e3bde2e7b0ab0650011f1c3f6e18d41767a79c822687c25e9627`.
4. **Control self-entry** has no `sha256` (optional for control role per some runs, but combined with missing `retrieval_date` the run file fails v5 hygiene).

### Primary asset hashes — **PASS** (at audited commit)

| Path | Control sha256 | Verified |
| --- | --- | --- |
| `index.html` | `ff5977a39b65aa8eba07578f3a752e68bb24a4d5db592c88169e2eadc27da3ff` | Match |
| `fibra-2026-12-11.pdf` | `6a65fb1735ad84191310f3b3cecfd08daa868467aa037ccca9762c741068659a` | Match |
| `deck.yaml` | `eb616e594725d2fc00fcc72b3d88a09e48a95461d0fdfbf00b329000532e6a0f` | Match |

---

## 4. `[PENDIENTE]` hygiene — **PASS**

- Sponsor economics: tiers described without invented fee amounts; bullets tagged `[PENDIENTE]` where fees / sign-off missing.
- No invented forward programme impact numbers for FIBRA itself.
- Venture names (REEMADE, SLOW, Piña & Kakaw, etc.) tied to desk guidance or marked `[PENDIENTE]`.
- Ecosystem slide uses **counts only** (no lead names on slide).
- Benchmark row cites **€200k × 10** as H&M GCA reference, not FIBRA funding.

---

## Minor defects (non-blocking for content)

| ID | Item |
| --- | --- |
| M1 | Control file `checker` field still reads `Hands X (FB-13)`; should reference FB-15 when updated. |
| M2 | Slide 11 prints retired $30M / $23M / $15M variant labels on the PDF — safe in internal call deck but consider moving to notes-only before external PDF share. |
| M3 | `SOURCES.md` footer references FB-13 checker; stale after FB-15. |

---

## Checker actions taken

- Did **not** modify branch `cursor/fibra-fb10-deck-build-32f0` or PR #261.
- Ran read-only hash verification on audited commit paths (checked out on FB-10 branch locally, then returned to checker branch on `main`).
- Re-ran `lint.sh` / `overflow-check.mjs` locally for evidence (dist build; PDF not rewritten on audited commit after `git checkout --` restore).

---

## Recommendation

1. **FB-10 maker:** Fix `fb-10.asset.control.json` to v5 (roles, `retrieval_date`, refresh `SOURCES.md` hash or revert SOURCES to recorded hash).
2. **Gideon HITL:** Deck HTML/PDF suitable for **internal** Fri 11 Dec call review once control file is repaired; **Awaiting Gideon's approval** before external send (per control `hitl`).

*Maker ≠ checker. This file is checker output only.*