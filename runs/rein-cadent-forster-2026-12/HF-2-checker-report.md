# HF-2 checker report — Howard Forster (Cadent Gas) energy-enabler brief

**Maker PR:** [#274](https://github.com/gideonblaauw-creator/cth-plugin/pull/274) (`origin/cursor/hf-1-cadent-forster-energy-brief-7f6e`)  
**Checker:** HF-2 (independent; did not modify HF-1 branch)  
**Audit date:** 2026-12-10  
**Schema source:** `origin/cursor/fb-07-accelerator-map-2897:nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json`

## Top-line verdict

**FAIL** — one blocking defect: REIN portfolio impact figures and aggregate venture counts in the paste-ready paragraph are **not verifiable** against any v3b source file present in this repository (see § Content & guardrails, row C7).

Non-blocking notes are listed in the table; schema, SHA-256, word count, brand/guardrail, and HITL checks **pass**.

---

## Paste-ready paragraph (exact, for audit)

> For a utility and infrastructure partner such as Cadent Gas, the energy transition is most valuable when it is the enabling layer for health, education, and other Sustainable Development Goals (SDGs) in remote and last-mile communities—not a standalone decarbonisation metric. Reliable, right-sized clean power lets clinics run cold chains, schools sustain connectivity, and local enterprises hold jobs that keep families in place. REIN Hubs, with CleantechHUB, stress-tests and routes proven technologies from hub cohorts into CCE Hub and SDG programmes across Latin America and partner geographies, recycling partner economics into the next deployment wave. Pipeline operators such as SunCompany (last-mile solar), MubOn (metered EV charging), Novatio and SEOS (distributed energy in underserved markets), and Parsons Kinetics (productive-use applications) show how electrons become daily services. The verified REIN portfolio links 23 deals and 13 ventures, up to 4.3M t CO₂e avoided, and roughly 1,000 jobs—an outcomes-led story utilities can help accelerate at the edge of the network.

**Exact word count (paste-ready paragraph):** **156** words (whitespace-delimited tokens; HF-1 PR cites ~156).

---

## Check-by-check

| ID | Check | Method | Result | Notes |
|----|--------|--------|--------|-------|
| **C1** | Paste-ready paragraph 120–180 words | Whitespace word count on paragraph between `---` fences in `HF-1-cadent-forster-energy-enabler-brief.md` | **PASS** | 156 words |
| **C2** | Crisp executive English; energy as enabler for health, education, SDGs; remote/last-mile; Howard Forster / Cadent Gas utility framing | Read-through | **PASS** | Opening utility frame; clinics/schools/jobs; SDG + last-mile language |
| **C3** | REIN Hubs brand; CleantechHUB as operator/credit | Grep + read | **PASS** | “REIN Hubs, with CleantechHUB”; brand field `REIN` in control JSON |
| **C4** | Zero biomass/biochar **lead** | Case-insensitive scan of paragraph | **PASS** | No “biomass” or “biochar” in paragraph |
| **C5** | Zero mention of Teclogi | Case-insensitive scan of full brief | **PASS** | Not present |
| **C6** | Named ventures vs repo sources | `git grep` on `origin/main` / HF-1 tree | **PARTIAL** | **MubOn**, **Novatio**, **SEOS**: portfolio references in repo (e.g. `decks/zidi-meg-2026-12-01/`, `decks/nexus-co2/`). **SunCompany**, **Parsons Kinetics**: **no** matches in repo; operator list only in HF-1 guardrails table (Gideon → Laurence, 6 Nov 2026), not in v3b artifact |
| **C7** | Impact figures: 23 deals, 13 ventures, up to 4.3M t CO₂e, ~1,000 jobs (+ table US$42.2M) vs **v3b sources cited in repo** | `git grep` branches `main`, `hf-1`, `fb-07` for figures and `v3b` | **FAIL (blocking)** | Figures appear **only** in HF-1 brief. Closest repo pointer: `origin/cursor/fb-07-accelerator-map-2897:runs/fibra-2026-12-10/accelerator-to-fibra-map.md` — “Use **26 Nov v3b fact sheet only**” / `gmail-digest` (**not** in git). No v3b fact sheet file in repo to verify counts |
| **C8** | Explicit HITL before Laurence external send | Read header + Sources table | **PASS** | Header: “await Gideon Blaauw approval before external send”; table: “**Awaiting Gideon's approval** before Laurence sends to Cadent Gas”; `pendiente` in control JSON |

---

## Schema & integrity (`hf-1.asset.control.json`)

| ID | Check | Method | Result | Evidence |
|----|--------|--------|--------|----------|
| **S1** | `jsonschema` vs RUN-FILE-SCHEMA v5 | `python3 -m jsonschema -i hf-1.asset.control.json RUN-FILE-SCHEMA.v5.json` | **PASS** | Exit code **0** (see below) |
| **S2** | SHA-256 of primary markdown | `sha256sum` on blob from `origin/cursor/hf-1-cadent-forster-energy-brief-7f6e` | **PASS** | Computed: `bf63da6dd9398cc9ac96fe547022cd49cc179974526bac3130d46725dc06fbf3` = control `assets[0].sha256` |
| **S3** | `retrieval_date` present and valid | ISO date in control JSON | **PASS** | `"2026-12-10"` |
| **S4** | `assets[].role` ∈ `primary\|control\|support` | Read control JSON | **PASS** | `primary`, `control`, `support` |

### `jsonschema` output (HF-2 run)

```
/home/ubuntu/.local/lib/python3.12/site-packages/jsonschema/__main__.py:4: DeprecationWarning: The jsonschema CLI is deprecated and will be removed in a future version. Please use check-jsonschema instead, which can be installed from https://pypi.org/project/check-jsonschema/
  from jsonschema.cli import main
```

(Validator produced no instance errors; shell exit code **0**.)

### SHA-256 verification (primary asset)

| Field | Value |
|--------|--------|
| Asset path | `runs/rein-cadent-forster-2026-12/HF-1-cadent-forster-energy-enabler-brief.md` |
| Control `sha256` | `bf63da6dd9398cc9ac96fe547022cd49cc179974526bac3130d46725dc06fbf3` |
| HF-2 recomputed | `bf63da6dd9398cc9ac96fe547022cd49cc179974526bac3130d46725dc06fbf3` |
| Match | **Yes** |

---

## Blocking defects (must fix on HF-1 before external send)

1. **C7 — Unverified REIN v3b portfolio stats in paragraph**  
   Claims “23 deals and 13 ventures, up to 4.3M t CO₂e avoided, and roughly 1,000 jobs” (and table line US$42.2M mobilized) lack an in-repo v3b source to audit against. **Remediation:** Add/commit the canonical 26 Nov v3b fact sheet (or a repo-cited excerpt with matching numbers), or remove/replace figures until HF-2 can re-verify.

---

## Non-blocking recommendations

- **C6:** Consider aligning **SunCompany** with in-repo naming (**Sunco** desk/portfolio) if that is the intended entity, or cite a repo path for SunCompany.
- **Support asset path:** Control lists `nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json` as `support`, but that path exists on `fb-07`, not on HF-1/`main` until lanes merge — informational for lane integration only (schema validation still passes).

---

## Checker sign-off

| Role | ID | Verdict |
|------|-----|---------|
| Maker | HF-1 | Deliverables present on PR #274 |
| Checker | HF-2 | **FAIL** (blocking: C7) |