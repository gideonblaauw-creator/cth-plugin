# GTM-1-CHK checker report

| Field | Value |
|-------|--------|
| **Action** | GTM-1 (`J-6`) |
| **Checker** | GTM-1-CHK |
| **Subject branch** | `origin/cursor/gtm-1-2027-strategy-e7ee` (PR #275) |
| **Checker branch** | `cursor/gtm-1-chk-2027-strategy-checker` |
| **Audit date** | 2026-12-10 (UTC) |
| **Schema ref** | `origin/cursor/fb-07-accelerator-map-2897:nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json` |

## Top-line verdict: **PASS**

All ticket guardrails, schema validation, and SHA-256 integrity checks pass. Two **non-blocking editorial defects** should be fixed on the GTM-1 branch before GTM-2 external send (typo **PVB LIC** → **PVBLIC** in J-P4; HTML pipeline label **Nexus Micro Page** vs canonical **Nexus Startup Micro Page**).

---

## 1. Content and guardrails

Audited artifacts on `origin/cursor/gtm-1-2027-strategy-e7ee`:

- `runs/cth-gtm-2027-2026-12-10/CTH-2027-GTM-Strategy.md`
- `runs/cth-gtm-2027-2026-12-10/CTH-2027-GTM-Strategy.html`

| # | Check | Result | Evidence |
|---|--------|--------|----------|
| C1 | Three 2027 revenue drivers present and structurally correct | **PASS** | MD §Executive summary, §§3–5; HTML sections Driver i–iii |
| C2 | **PVBLIC / REIN:** US$50,000, Mar–Sep 2027 ideation, confirmed sourcing | **PASS** | MD §3.1 table; HTML driver-i table; sources table cites Gideon lock 10 Dec 2026 |
| C3 | **+2 hubs beyond FIBRA:** Mexico / Lupe Rodriguez, Qatar, Manchester–NCUK + GCGSS | **PASS** | MD §3.2 candidate table; HTML hub-expansion row |
| C4 | FIBRA funder GTM **11 Dec 2026**, **Jan 2027** launch | **PASS** | MD §3.3; HTML FIBRA row; Q1 milestones |
| C5 | Hub-pipeline tech → country programmes; economics recycled into **RAIN/REIN** | **PASS** | MD §3.2 theme; HTML theme row |
| C6 | **Consulting (CLEANTECHHUB INTERNATIONAL S.L.):** UNON/CTCN Suriname, GIZ, Greentec / GreenTec Capital | **PASS** | MD §4; HTML driver ii |
| C7 | Unverified consulting values marked **`[PENDIENTE]`** (UNON contract, GIZ USD 500K, Greentec SKU) | **PASS** | MD §§4.1–4.3; HTML `.pendiente` spans |
| C8 | **Grant funding (Fundación):** isolated desks, entity separation, no SL+Fundación on one contract | **PASS** | MD §§2, 5; HTML legal entities + driver iii |
| C9 | **Master pipeline** alignment (Academy LMS → Programs → CTH listing → Nexus Startup Card → Nexus Micro Page → optional Datalab → optional Growth) | **PASS** | MD §1 pipeline block (labels **Nexus Startup Micro Page**); HTML pipeline bar (drops “Startup” on Micro Page — see defect D2) |
| C10 | No fabricated numbers presented as confirmed (baselines sourced; fleet notes qualified) | **PASS** | USD 340K / upside tied to `decks/cth-estrategia-2027/SOURCES.md`; UNON ~90–99k explicitly unverified until RFP |
| C11 | HITL: awaiting Gideon before GTM-2 send to Jop | **PASS** | MD status line; HTML badge; control `hitl` field |
| C12 | HTML brand styling (#2D6A4F, #1B4332, #95D5B2), layout, hotlinks | **PASS** | Headless render `/opt/cursor/artifacts/gtm-1-html-preview.png`; Google Fonts CSS **HTTP 200** |
| C13 | Editorial quality (names / partner labels) | **PASS w/ note** | **D1:** J-P4 typo `REIN/PVB LIC` in MD and HTML (should be **PVBLIC**) |

### Revenue-driver spot check (acceptance criteria)

| Driver | Required elements | Status |
|--------|-------------------|--------|
| (i) PVBLIC / REIN | $50k; Mar–Sep 2027 ideation; +2 hubs; FIBRA 11 Dec / Jan launch; RAIN/REIN economics | **Complete** |
| (ii) Consulting SL | UNON, GIZ, Greentec; `[PENDIENTE]` on unverified amounts | **Complete** |
| (iii) Fundación grants | Isolated desks; legal separation from SL consulting | **Complete** |

---

## 2. Schema and integrity (`gtm-1.asset.control.json`)

| # | Check | Result | Detail |
|---|--------|--------|--------|
| S1 | `jsonschema` validate against RUN-FILE-SCHEMA v5 | **PASS** | Exit code 0 — see below |
| S2 | SHA-256 `CTH-2027-GTM-Strategy.md` | **PASS** | Computed = recorded |
| S3 | SHA-256 `CTH-2027-GTM-Strategy.html` | **PASS** | Computed = recorded |
| S4 | `retrieval_date` present and valid | **PASS** | `2026-12-10` |
| S5 | `assets[].role` ∈ {primary, control, support} | **PASS** | primary, support, control |

### SHA-256 verification

| Asset | `assets[].sha256` (control JSON) | Recomputed (`git show` on GTM-1 branch) | Match |
|-------|----------------------------------|----------------------------------------|-------|
| `CTH-2027-GTM-Strategy.md` | `58d5ed14d480faf09b8311489cfdae3eb696d14fac3c6af7162c0ef994884fc9` | `58d5ed14d480faf09b8311489cfdae3eb696d14fac3c6af7162c0ef994884fc9` | **yes** |
| `CTH-2027-GTM-Strategy.html` | `6874e63bdc772db608f0ecfbe604a3216f7fa9cf760979bf2ae672211db87deb` | `6874e63bdc772db608f0ecfbe604a3216f7fa9cf760979bf2ae672211db87deb` | **yes** |

Commands:

```bash
git show origin/cursor/gtm-1-2027-strategy-e7ee:runs/cth-gtm-2027-2026-12-10/CTH-2027-GTM-Strategy.md | sha256sum
git show origin/cursor/gtm-1-2027-strategy-e7ee:runs/cth-gtm-2027-2026-12-10/CTH-2027-GTM-Strategy.html | sha256sum
```

### `jsonschema` output

```
OK: instance validates against RUN-FILE-SCHEMA.v5.json
exit: 0
```

---

## 3. Non-blocking defects (maker fix on GTM-1 branch)

| ID | Severity | Location | Issue | Suggested fix |
|----|----------|----------|-------|----------------|
| **D1** | Editorial | MD J-P4; HTML J-P4 row | `REIN/PVB LIC` | Replace with `REIN/PVBLIC` |
| **D2** | Editorial | HTML master pipeline bar | `Nexus Micro Page` | Align with MD/canonical: `Nexus Startup Micro Page` |

---

## 4. Checker scope statement

- Did **not** modify `origin/cursor/gtm-1-2027-strategy-e7ee`.
- This commit adds only `GTM-1-CHK-checker-report.md` on `cursor/gtm-1-chk-2027-strategy-checker`.

---

*GTM-1-CHK · maker ≠ checker*