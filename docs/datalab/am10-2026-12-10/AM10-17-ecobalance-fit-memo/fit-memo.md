# EcoBalance × CleantechHUB Datalab — Partnership Fit Memo

**PRODUCT LINE:** datalab  
**SUB-PRODUCT:** vitrina / living-lab  
**AUDIENCE:** lead  
**Run:** AM10-17  
**Prepared:** 2026-12-10 (UTC)  
**HITL:** Awaiting Gideon's approval — research memo only; no outreach executed.

---

## Executive summary

EcoBalance Technologies is an engineering, logistics, and construction firm focused on turnkey solar and agrivoltaic systems, with a Colombia office in Bogotá and a flagship **Invit** agrivoltaic pilot in Tibasosa, Boyacá (publicly described through 2022). Their offer spans photovoltaic greenhouses, commercial rooftop/ground solar, and floating PV—closer to **industrial/agricultural EPC plus innovation** than to consumer instant-quote platforms such as SEOS Energy.

**Fit:** Strong **Vitrina de Innovación** and **Living Lab (Mide)** candidate for agrivoltaics and rural microgrid narratives; selective **Sandbox (Decide)** potential if a corporate buyer needs governed pilot evidence (yield, kWh, grid-connection constraints) against Datalab’s public baselines. **Observa (Datalab core)** alignment is moderate: open solar irradiance, coverage, and sustainability-intensity layers can contextualize pilots, but EcoBalance’s proprietary pilot telemetry is not public and would need consent to publish even in anonymized form.

**Recommended entry:** Start with a **Vitrina innovator onboarding MOU** (public card + consent framework), then scope one **Living Lab** dataset slice (Invit or next corporate agrivoltaic site) before pitching a named corporate Sandbox. **Frugal Studio / 4 Dec 2026 meeting linkage:** `[PENDIENTE]` — not verified in this repo pass.

| Dimension | Assessment |
|-----------|------------|
| Strategic fit (Datalab pillar) | **High** for innovation showcase and agro–energy co-pilot storytelling |
| Data readiness | **Low–medium** publicly; **unknown** for machine-readable 2026 pilot exports `[PENDIENTE]` |
| Corporate Sandbox pull | **Medium** — best matched to energy, agro-industrial, and food/chilled logistics accounts on the Datalab corporate map |
| Risk | Stale public pilot narrative (2022 press); rural grid-capacity theme needs fresh validation |

---

## 1. Company snapshot

### What they build and operate

| Layer | Public description | Notes |
|-------|-------------------|--------|
| **Photovoltaic greenhouses (Invit / agrivoltaics)** | Proprietary greenhouse design: solar for on-farm processes plus sale of surplus; climate control and water conservation | Modular structure ~4 m height; agriculture under PV array |
| **Commercial solar** | Rooftop or ground systems for firms: self-consumption and surplus sale | Turnkey positioning |
| **Floating solar** | Floating PV where land is scarce and water bodies exist | Cites global installed GW experience (not Colombia-specific figure in source) |
| **Delivery model** | Engineering, logistics, construction: connection study, environmental permits, financial structuring, detailed engineering, logistics, construction, commissioning | “Llave en mano” |

### Solar pilot focus (Colombia)

| Item | Detail |
|------|--------|
| **Named pilot** | **Invit** — agrivoltaic greenhouse in **Tibasosa, Boyacá** |
| **Public status (last detailed press)** | Operating pilot with meteorological station, cameras, tomato crop (article dated **2022-09-08**) |
| **2026 operational update** | `[PENDIENTE]` — no authoritative public refresh found in this pass |
| **Stated ambition** | Microgrid between farms up to **~1 MW** perimeter per municipality; roll-out across departments | Short/medium term goals in 2022 interview |
| **Business model (3 axes)** | (1) Technology financier / investor, (2) Farmer or agribusiness operator, (3) State or private actor seeking carbon footprint reduction | Per 2022 interview |

### Geography and customers

| Topic | Detail |
|-------|--------|
| **Legal entity (Colombia)** | Ecobalance Technologies **SAS** |
| **Bogotá office** | Cra. 15 # 88-21, Oficina 702 |
| **Contact (agrivoltaics)** | agrivoltaics@ecobalance.tech · (+57)-1-390-9572 |
| **Geography** | Colombia projects emphasized; company cites **national and international** execution via supply chain |
| **Target customers** | Agribusiness and farmers (agrivoltaics); **enterprises** (commercial solar); clients with **lakes/reservoirs** (floating) |
| **Go-to-market nuance** | Community pedagogy and multi-year implementation agreements mentioned for first rural alliances |

### Team and leadership (public only)

| Name | Role (as listed publicly) | Geography |
|------|---------------------------|-----------|
| **Victor Niño, Ph.D., PE** | Founder; technology and business development (company formation; agrivoltaic pilots incl. Colombia) | U.S. (Franklin, WI area) |
| **Fernando Pérez Galvis** | Director, Engineering and Construction, **LATAM** | Bogotá, Colombia |
| **Elise Couillard** | Director of Solar Energy | U.S. |
| **Headcount / HQ** | LinkedIn company snippet: **1–10 employees**; HQ **Franklin, Wisconsin**; presence **Colombia, Mexico, U.S.** | Treat employee count as LinkedIn estimate |

---

## 2. Datalab fit across three spaces

### 2.1 Datalab — Observa (open / public energy layers)

Public layers that **contextualize** EcoBalance pilots without exposing their proprietary SCADA:

| Open or public layer | Relevance to EcoBalance | Datalab use |
|---------------------|-------------------------|-------------|
| **Corporate GHG intensity map (OSI-adapted)** | Datalab public showcase publishes intensity methodology and corporate map | Situate agro-industrial buyers considering agrivoltaics next to sector peers |
| **UPME PIEC / ICEE coverage planning** | PIEC 2024–2028 stresses microrredes, local renewables (solar, wind), universalization costs | Frame rural Invit sites vs interconnection and microrred investment narratives |
| **Google Solar API BASE (Colombia GA)** | Documented residential BASE coverage; screening layer for roof/portfolio solar | Compare **commercial/rooftop** offer vs **agrivoltaic** land use—not a substitute for farm-level agronomy |
| **Territorial / risk pilots (e.g. Mompox twin)** | Illustrates Datalab Living Lab pattern: public geodata + illustrative scenario | Parallel **story arc**: territory twin (flood) ↔ **agro–energy twin** (yield + kWh) `[PENDIENTE]` productization |

**Gap:** No verified public API from EcoBalance for live production data. Any Observa integration requires **consented exports** or manual curated indicators on the innovator card.

### 2.2 Vitrina de Innovación — innovator card and anonymized pilot dataset

**Proposed innovator card (public-safe fields)**

| Field | Example content (draft) | Source type |
|-------|-------------------------|-------------|
| Innovator | EcoBalance Technologies | Consented vitrina |
| Segment | Agrivoltaics · commercial solar · floating PV | Website |
| Geography | Colombia (Bogotá office); pilot reference Boyacá | Press + website |
| Problem | Dual land use: food + clean generation; rural diesel displacement for pumping/milking | Press |
| Maturity | Pilot demonstrated (Invit); commercial lines active | Press (stale date — flag) |
| CTH hook | “Pilot-to-evidence” for corporate Scope 2 / agro supply chain pilots | Datalab positioning |

**Anonymized pilot dataset (Living Lab–adjacent vitrina exhibit)**

| Dataset slice | Fields | Anonymization |
|---------------|--------|----------------|
| Agrivoltaic pilot | Monthly kWh, self-consumption vs export, crop type, rainfall/temp summary, outage count | Remove finca name, exact geo, partner brands |
| Engineering | Module layout class, height class, grid-connection outcome class | No single-line diagrams with NERC IDs |
| Impact narrative | Diesel displacement proxy, jobs local % | Ranges only |

**Comparison to existing solar vitrina pattern (SEOS Energy) — no confidential terms**

| Aspect | SEOS Energy (public vitrina/Nexus pattern) | EcoBalance (proposed) |
|--------|--------------------------------------------|------------------------|
| Core offer | B2C/B2B **rooftop solar platform**; instant precotización; installer network | **Turnkey EPC**; **agrivoltaics** and floating PV |
| Data story | Customer bill savings; platform-wide generation counters on website | **Land-use co-production**; rural grid constraints; agronomic performance |
| Segment | Homes, business, enterprise, condominiums | Farms, agro-industry, large commercial estates |
| Datalab card emphasis | Digital distribution + quality seal | **Innovation hardware + permits/finance stack** |
| CO₂ narrative | Website cites aggregate tCO₂ avoided | `[PENDIENTE]` verified 2026 counter — not cited here |

SEOS public metrics (e.g. self-reported avoided emissions on Nexus research extracts) are **not** EcoBalance numbers—do not merge.

### 2.3 Living Lab (Mide) and Sandbox (Decide) — corporate buyer angles

Datalab GTM names **primary corporates** for outreach: Ecopetrol, ISA/Intercolombia, GEB, Enel, Celsia, Terpel, EPM, plus Argos, Avianca, Smurfit Kappa, Compensar, Constructora Bolívar. Advisory materials cite a **93-profile** corporate showcase (Oct 2026); the live public map showed **59** companies with cited HQs (2026-12-10 fetch)—treat as evolving inventory.

| Corporate (roster) | Pilot angle with EcoBalance | Sandbox (Decide) question |
|--------------------|----------------------------|---------------------------|
| **Smurfit Kappa** | Packaging/agro supply chain; on-site solar + land constraints | Can agrivoltaics support **renewable PPA + land** goals on owned or supplier land? |
| **Argos** | Industrial electricity demand; potential **rooftop/ground** solar at plants | ROI vs EPC risk—need site-level load curves |
| **Celsia / Enel / GEB / ISA / Ecopetrol / Terpel / EPM** | Energy incumbents exploring **distributed generation**, rural supply, or Scope 3 pilots | Does Invit-style microgrid fit **non-wire** or rural reliability programs? |
| **Compensar** | Large affiliated firm base; agro and SMB electricity burden | Living Lab: **template** for affiliated agro SMBs (data stays with innovator) |
| **Avianca** | Indirect (fuels); weaker direct fit unless catering/agro subsidiaries | **Low** priority unless catering estate land identified |
| **Constructora Bolívar** | Real estate + territorial twins; complementary to air/urban pilots | **Medium** — roof portfolios on new districts |

**Living Lab (Mide) pattern:** Closed pilot instrumentation with a **public baseline** (Observa layers + anonymized benchmarks)—matches Datalab GTM line: startups keep raw IP; corporates get read-only, provenance-backed views.

**Sandbox (Decide):** Book after one corporate names a **single site** and data-sharing tier; EcoBalance’s financier–farmer–sponsor triangle needs a clear **corporate sponsor** seat.

---

## 3. Partnership offer, next steps, risks

### Recommended CTH Datalab entry offer

| Option | When | Deliverable |
|--------|------|-------------|
| **A — Vitrina onboarding MOU (recommended first)** | EcoBalance agrees public innovator card + disclosure rules | Vitrina page, consent log, optional anonymized KPI appendix |
| **B — Living Lab pilot envelope** | After A; one site (Invit refresh or new) | Governed data room + comparison to Observa baselines |
| **C — Sandbox (Decide) with named corporate** | After corporate HITL selects sponsor + site | Decision brief for buyer C-suite (read-only Client Product) |

Lead with **A + scoping call for B**; do not open Sandbox without corporate sponsor.

### Key questions for first call

1. What is the **2026 status** of Invit (production, kWh, grid export, crops)—and what can be shared under anonymized vitrina rules?
2. Which **two** corporate-vertical hypotheses (agro-export, utility DG, industrial rooftop) are you pursuing in Colombia this quarter?
3. Do you hold **machine-readable** telemetry (monthly CSV/API), or only engineering reports?
4. Who signs for **Colombia** (SAS) and who owns **IP** on greenhouse design?
5. What **grid-upgrade** costs blocked rural expansion—per your 2022 narrative—and what changed with UPME/URT rules since?
6. How does **Frugal Studio** relate to your roadmap `[PENDIENTE]` per ticket lineage (4 Dec 2026 meeting)?

### Risks and gaps

| Risk | Mitigation |
|------|------------|
| Public narrative ends **2022** | Require fresh pilot facts before vitrina publish |
| Rural interconnection capacity | Pair with UPME/operator context; no invented MW figures |
| Segment overlap with **SEOS** (rooftop B2C) | Position EcoBalance as **agrivoltaic / EPC**, not marketplace |
| Data consent / Campesino privacy | Anonymize; HITL on every public field |
| Ticket context (Felipe / Frugal) | Confirm with Gideon desk records outside repo |

### Felipe update snippet (I-9Dec-04) — for Gideon

- **EcoBalance** (Bogotá SAS; U.S.-founded EPC) offers agrivoltaic greenhouses, commercial solar, and floating PV; public flagship **Invit** pilot in Tibasosa, Boyacá—last detailed press **2022**, 2026 stats `[PENDIENTE]`.
- **Datalab fit:** prioritize **Vitrina + Living Lab** (agro–energy evidence); Sandbox only with a named corporate from the Datalab roster (energy or agro-industrial).
- **Next step:** MOU-scoped vitrina onboarding and scoping call—**no outreach sent** from this research run.

---

## SOURCES

| ID | Fact or number | URL | Access date |
|----|----------------|-----|-------------|
| S1 | Company tagline, three solution lines, turnkey service list | https://ecobalance.co/ | 2026-12-10 |
| S2 | Agrivoltaic greenhouse value proposition (land + energy) | https://ecobalance.co/invernaderos-fotovoltaicos/ | 2026-12-10 |
| S3 | Colombia SAS, Bogotá address, agrivoltaics email and phone | https://ecobalance.co/contacto/ | 2026-12-10 |
| S4 | Invit definition; Tibasosa pilot; 4 m structure; tomato crop; meteorological station; 70 cm plant height (Jul–Sep 2022 timeline); MW-per-municipality goal; three-actor business model; rural grid capacity challenge | https://www.agronegocios.co/tecnologia/invit-tiene-como-doble-objetivo-cultivar-alimentos-y-generacion-de-energias-limpias-3442893 | 2026-12-10 |
| S5 | First PV greenhouse in Colombia/LatAm launch (qualitative) | https://www.linkedin.com/posts/ecobalance-technologies_agrivoltaic-systems-photovoltaic-greenhouses-activity-6962744266536165376-i0pQ | 2026-12-10 |
| S6 | Fernando Pérez Galvis — Director Engineering & Construction LATAM; Bogotá | https://www.linkedin.com/in/fernando-perez-galvis-20029424 | 2026-12-10 |
| S7 | Victor Niño — Founder; Colombia office; agrivoltaic pilots | https://www.linkedin.com/in/victornino | 2026-12-10 |
| S8 | Elise Couillard — Director of Solar Energy | https://www.linkedin.com/in/elise-couillard-3a50a4198 | 2026-12-10 |
| S9 | Nov 2026 webinar — Fernando Pérez Galvis as EcoBalance speaker (agrivoltaic models LATAM) | https://es.linkedin.com/posts/ecobalance-technologies_join-us-tomorrow-for-our-last-webinar-activity-7530762576125706240-02ZT | 2026-12-10 |
| S10 | Datalab public showcase — OSI-style intensity methodology; corporate map count **59** on page | https://datalab.cleantechhub.net | 2026-12-10 |
| S11 | Datalab positioning, corporate names, vitrina/Living Lab language | `docs/gtm/2026-11-27-datalab-gtm-outline.md` (repo) | 2026-12-10 |
| S12 | **93 profiles**, 3 datasets (Oct 2026 showcase) | `decks/cth-estrategia-2027/SOURCES.md` citing Report v9.2 §5 (repo) | 2026-12-10 |
| S13 | SEOS — rooftop/B2C platform, projects, aggregate impact counters | https://seosenergy.co/ | 2026-12-10 |
| S14 | SEOS Nexus card — **645** t CO₂ avoided (self-reported) | `research/nexus-co2/co2.csv` (repo) citing https://seosenergy.co/ | 2026-12-10 |
| S15 | PIEC 2024–2028 — microrredes, solar/eólica, **32,23 billones COP** investment (page text) | https://www.upme.gov.co/simec/planeacion-energetica/plan-de-expansion-de-cobertura/ | 2026-12-10 |
| S16 | Google Solar API BASE Colombia GA (context for rooftop screening) | `docs/energy-coop/solar-api-coverage-2026-11.md` (repo) | 2026-12-10 |
| S17 | Frugal Studio as Datalab ally (name only) | `docs/gtm/2026-11-27-datalab-gtm-outline.md` (repo) | 2026-12-10 |
| P1 | 4 Dec 2026 Frugal Studio meeting action n5 / Felipe I-9Dec-04 lineage | `[PENDIENTE]` — not in repo | 2026-12-10 |
| P2 | Invit 2026 production / kWh / financials | `[PENDIENTE]` | 2026-12-10 |
| P3 | EcoBalance ↔ Frugal Studio commercial relationship | `[PENDIENTE]` | 2026-12-10 |