# AM10-06b — Externado DID HTML prototype review brief

**Run:** AM10-06b · **Maker:** Cloud Hands (`composer-2.5`) · **Status:** Made (awaiting checker + Gideon HITL)  
**Source artefact:** `direccion-innovacion-desarrollo-externado.html` (851,413 bytes; SHA-256 `48c6c2512b831185c6b726dc6125342cfa57bb2a83c3e541e78051316d803b79`)  
**Audience:** Gideon Blaauw, CEE Externado, Earth Observatory desks (`programs` + `datalab`)

## Executive summary

The prototype is a **single-file, hash-routed institutional microsite** for **Dirección de Innovación y Desarrollo (DID)**, with **Observatorio de la Tierra** embedded as section **4.6** inside the CEE / “Conectar para innovar” pillar. It is explicitly marked **“Prototipo · Propuesta para validación”** and **not an official published site**.

**Strengths for AM10-06:** Rich narrative on collaboration, Datalab-as-evidence, five lenses, multinivel transitions, and differentiation between Observatorio de la Tierra and Observatorio Empresarial Emprende+.

**Risks for AM10-06 / AM10-07:** Governance copy still frames **CleantechHUB Foundation as Datalab operator/custodian** and **CEE as operational executor**—misaligned with **9 Dec 2026 Observatorio agreements** (Externado host, CTH strategic partner, **strategic guarantor not operator**, external committee with APC, Impulsa, MinCiencias, DNP, GIZ, Fontur meeting quarterly). The page has **no dual-logo Observatorio landing**, **no named external committee**, and **placeholder programme tables** (“contenido por alimentar”) that must not be copied into paper v2.

**Taxonomy flag (AM-1):** `asset-map-2026-12-08.json` has no `observatorio` or `living-labs` under `programs`; this run tags **`sub_product: ideation`** with **`client_pillars: ["programs", "datalab"]`** until Gideon extends the asset map.

---

## (a) Structure and UX architecture

### Page shell (static DOM)

| Region | Role | Notes |
|--------|------|--------|
| `header.brand` | Institutional chrome | Externado wordmark only; utility + `mainnav` links point to `uexternado.edu.co` (generic placeholders). |
| `div.titleband` | Section identity | “La Universidad · Gestión institucional” / **Dirección de Innovación y Desarrollo**. |
| `nav.subnav#nav` | Primary IA | **JS-injected** from `D.nav` (five numbered pillars). Sticky; `aria-label="Navegación de la Dirección"`. |
| `main#app` | Content canvas | **Fully JS-rendered** (`render()` → `home()` or `article(id)`). |
| `footer.footer` | Wayfinding + disclaimer | Links to `#1.1`, `#4.1`, `#4.6`; prototype disclaimer Dec 2026. |
| `div.badge` | Prototype ribbon | Fixed “Prototipo · Propuesta para validación”. |

### Routing and views

- **Router:** `location.hash` (`#inicio`, `#1` … `#5`, or `#1.1` … `#5.7`). Invalid hashes fall back to `inicio`.
- **Home (`inicio`):** Six scroll sections (hero, two horizons, capabilities grid, CEE banner, Observatorio lenses teaser, territorios helix + 7-step process, CTA grid).
- **Interior articles:** Breadcrumb + left **sidebar** (section siblings) + article body. Group overviews (`#1`…`#5`) show tile grid with truncated `D.content` intros.
- **Deep pages with custom `extras(id)` layouts:** Notably `4.1` (CEE panel), `4.2`–`4.6`, `5.4`, `5.5`/`5.7`, parts of `1.1`, `2.x`, `3.x`, `5.1`/`5.2`.

### Navigation interactions

- Top nav: **dropdown** per pillar (`toggleNav`, click-outside close, **Escape** closes).
- Hash buttons: `go(id)` sets hash; `navbutton.active` highlights pillar from hash prefix.
- **CEE sub-portfolio:** Pill switcher `selectCee(i)` on `4.1`.
- **Observatorio:** `lenses()` SVG + `selectLens`; reused on home teaser and `4.6`.
- **Territorios:** `helix()` cuádruple-hélice SVG + `selectActor`; `process()` seven-step selector.
- **Tiles:** Throughout home and overviews navigate via `onclick="go('…')"`.

### Static vs JS-rendered

| Static in HTML | Rendered in JS |
|----------------|----------------|
| Header, title band, footer shell, badge | Nav rows, all `main` content, document `title` |
| CSS (embedded `<style>`) | Tables, notes, photos via `D.imgs`, SVG diagrams |

### Accessibility and responsive cues

- **Positive:** `lang="es"`; `aria-label` on brand home, subnav, some SVGs (`role="img"`); `aria-expanded` on nav buttons; `focus-visible` outline `#e9a550` on links/buttons; keyboard **Enter** on lens/actor SVG groups; `prefers-reduced-motion` disables smooth scroll/transitions.
- **Gaps:** Many interactive elements are `<button onclick="…">` without expanded state beyond nav; lens/step tiles lack `aria-current`; sidebar hidden on small viewports (`max-width:560px`) with no alternate TOC; hero text contrast relies on gradient overlay only.
- **Responsive:** Breakpoints **900px** and **560px** reflow grids (3→2→1 columns), stack `sectionhead`/`banner`/`articlelayout`, shrink hero, wrap nav (dropdown positioning flips on odd items).

### UX architecture diagram (logical)

```mermaid
flowchart TD
  subgraph static [Static shell]
    H[header.brand]
    T[titleband DID]
    F[footer + prototype badge]
  end
  subgraph dynamic [JS SPA hash router]
    N[nav from D.nav]
    R[render hash]
    HI[home multi-section]
    AR[article + sidebar]
    EX[extras custom layouts]
  end
  H --> N
  N --> R
  R --> HI
  R --> AR
  AR --> EX
  R --> F
```

---

## (b) Messaging and narrative audit

### Positioning of DID vs Observatorio de la Tierra

| Entity | How the prototype positions it (verbatim cues) |
|--------|------------------------------------------------|
| **Dirección de Innovación y Desarrollo** | Title band + hero: *«Construimos futuros. Transformamos realidades.»*; systemic innovation, PDI 2026–2030, internal transformation + territorial projection. |
| **Observatorio de la Tierra** | Tagline *«OBSERVA. ACTÚA. TRANSFORMA.»*; *«programa de articulación entre la Universidad Externado de Colombia y CleantechHUB»*; collaboration lens, knowledge for decisions, **dato as infrastructure**; section **4.6** and home section 04. |
| **CEE** | *«Maduramos emprendedores. Aceleramos empresas. Transformamos territorios.»*; actor row labels CEE **«Operación especializada»**. |
| **CleantechHUB** | Named in `4.6` body, `4.5` platforms list, `5.1` territorios string; **not** in header/footer branding. |

### Alignment vs 9 Dec 2026 Observatorio agreements

Reference baseline: `am-20-lineup.md` L38–40 (ticket context).

| Agreement element | Prototype alignment | Gap / action |
|-------------------|---------------------|--------------|
| Externado as **host** | `4.6`: *«La Universidad es la casa académica»* | **Partial align** — host framing present but buried inside technical V3 block, not top-level governance. |
| CTH as **strategic partner** | Partnership named; CleantechHUB in programmes | **Gap** — partner role overshadowed by **operational custody** language (see below). |
| **Own page, both logos** | Single DID prototype; Externado logo only | **Not present** — needs separate Observatorio page spec for AM10-06. |
| **External committee** (APC, Impulsa, MinCiencias, DNP, GIZ, Fontur), **quarterly** | Not named as committee; APC appears only in `5.1` territorios string | **Major gap** for AM10-06 § governance. |
| **Andrés Ortega left out** | No mention | **Align** (no counter-evidence in HTML). |
| Themes: **climate / technology / housing** | Lenses: Ambiental, Urbana (air), Rural, Ciudadana, Mercado; IA/Datalab cross-cut | **Partial** — climate + tech strong; **housing not explicit** (Urbana ≠ vivienda). |
| **Sustainable tourism** as entry | Not explicit in Observatorio copy | **Gap** — add in paper v2; do not import from prototype. |
| **Strategic guarantor, not operator** | `4.6` assigns CTH **«custodia del contrato y la operación de Datalab»**; CEE **operación especializada** | **Conflict** — must be rewritten for AM10-06/07. |
| Prior EO framing (Datalab public face, CTH data custody, Living Labs / Mompox) | Living LABe+ / Lab-TdCEe+; Mompox **not** in HTML | **Partial** — territorial digital twin case **not** in prototype. |

### Placeholder, dummy, or unverified claims (do not copy to AM10-06)

| Location | Flag |
|----------|------|
| Footer | *«Prototipo de arquitectura de información V5 · Diciembre de 2026 · Documento de trabajo… No es un sitio oficial publicado.»* |
| Home caption | Images *«no corresponden a proyectos acreditados»*. |
| `4.5` programme table | Every row: *«Contenido por alimentar»* — **dummy news/events**. |
| `4.6` closing `note()` | V3 draft; no clients/partners/dates/territories without approval; REIN mechanism **requires confirmation**. |
| `4.6` Círculo de invitación | *«no implica membresía confirmada»*. |
| `4.4` / CEE notes | *«Oferta existente y proyectada; confirmar disponibilidad…»* |
| `D.cee` / pills | *«Página interna prevista para alimentación editorial…»* when no linked id |
| External URLs in header | All point to generic institutional home — **not verified DID destinations**. |

---

## (c) Programmes and initiatives inventory

**Legend — status:** `Prototype copy` = narrative in `D.content` / `extras`; `Editorial dummy` = explicit placeholder; `Structural UI` = navigational or diagram-only; `Proposed` = labelled propuesta / línea adicional.

### A. Primary IA routes (`D.nav` leaf pages)

| ID | Spanish title (verbatim) | English gloss | Audience | Status |
|----|--------------------------|---------------|----------|--------|
| 1.1 | Quiénes somos | Who we are — DID systemic innovation scope | Institutional / visitors | Prototype copy |
| 1.2 | Nuestro propósito y objetivos | Purpose and strategic objectives (PDI 2026–2030) | Leadership, faculty | Prototype copy |
| 1.3 | Cómo trabajamos | Innovation as collective construction; two horizons | Institutional | Prototype copy |
| 1.4 | Nuestro equipo | Transdisciplinary team | Institutional | Prototype copy |
| 2.1 | Sistema de Gestión de la Innovación | Innovation management system architecture | Admin / innovation units | Prototype copy |
| 2.2 | Gestión del conocimiento | Knowledge management; Banco de Conocimiento (projected) | Institutional | Prototype copy |
| 2.3 | Cultura de innovación | Innovation culture | University community | Prototype copy |
| 2.4 | Innovación Aplicada | Applied innovation / formative experiences | Leadership, community | Prototype copy |
| 2.5 | Gestión del cambio y evolución organizacional | Change management | Institutional | Prototype copy |
| 2.6 | Transformación digital | Digital transformation | Institutional | Prototype copy |
| 2.7 | Gestión estratégica del PDI | Strategic PDI management | Leadership | Prototype copy |
| 3.1 | Inteligencia institucional | Institutional intelligence | Decision-makers | Prototype copy |
| 3.2 | Gobernanza de datos | Data governance | Institutional / legal-tech | Prototype copy |
| 3.3 | Analítica e inteligencia artificial | Analytics and AI (ethical framing) | Institutional | Prototype copy |
| 3.4 | Prospectiva estratégica | Strategic foresight | Planning units | Prototype copy |
| 4.1 | Centro de Emprendimiento Externadista — CEE | CEE hub; Emprende+ model | Entrepreneurs, partners | Prototype copy |
| 4.2 | Modelo y Ruta Emprende+ | Emprende+ model and entrepreneurship route | Entrepreneurs | Prototype copy |
| 4.3 | Ecosistemas y modalidades de innovación | Innovation ecosystems and modalities | Ecosystem actors | Prototype copy |
| 4.4 | Soluciones Emprende+ | Emprende+ solutions portfolio | Clients, founders | Prototype copy; availability caveats |
| 4.5 | Programas emblemáticos | Flagship programmes as platforms | Ecosystem | **Editorial dummy** table body |
| 4.6 | Observatorio de la Tierra | Earth Observatory programme | Partners, territories | Prototype copy; **governance draft** |
| 5.1 | Prospectiva y desarrollo territorial | Territorial foresight | Territorial actors | Prototype copy |
| 5.2 | Visiones compartidas y desafíos estratégicos | Shared visions and strategic challenges | Territorial stakeholders | Prototype copy |
| 5.3 | Cooperación internacional y alianzas | International cooperation | Cooperation units | Prototype copy |
| 5.4 | Administración de fondos y recursos de terceros | Third-party funds administration (proposed line) | Funders, CEE | **Proposed** |
| 5.5 | Programas de transformación territorial | Territorial transformation programmes | Regions | Prototype copy |
| 5.6 | Impacto, apropiación y sostenibilidad | Impact and appropriation | Evaluators | Prototype copy |
| 5.7 | Ruta de Gestión de la Innovación | Innovation management route (7 steps on home) | PMO, territories | Prototype copy |

### B. CEE ecosystem pills (`D.cee`)

| Spanish title | English gloss | Audience | Status |
|---------------|---------------|----------|--------|
| Modelo Emprende+ | Scientific foundations, four E+ pillars | CEE users | Prototype copy |
| Ruta de Emprendimiento | 12 stages + specialized routes | Entrepreneurs | Prototype copy |
| Soluciones Emprende+ | Academy, Consulting, Lab-TdCEe+, Datalab Externadista | Clients | Prototype copy |
| Programas emblemáticos | Hult, CLP, REIN, CleantechHUB, etc. | Ecosystem | Mixed; see §C |
| Territorios / Externado LATAM | Regional innovation, RAP, APC Colombia… | Territorial | Prototype copy |
| Investigación y CTeI | Applied research; includes Observatorio de la Tierra | Research | Prototype copy |
| Datalab / IA y futuro del trabajo | Stage 12; datathons; ethical IA | Digital maturity | Prototype copy |
| Observatorio Empresarial Emprende+ | Dashboards distinct from Earth Observatory | Business intel | Prototype copy |
| Casos de Impacto | Verified impact stories | Public comms | Prototype copy (indicators claimed generic) |
| Comunidad Global Emprende+ | Mentors, investors, network | Community | Prototype copy |
| Fondos y recursos de terceros | Proposed fund line | Funders | **Proposed** |

### C. Emprende+ stages and routes (`extras 4.2`)

| Item | Spanish | English | Status |
|------|---------|---------|--------|
| Stages 1–12 | Descubrir … Datalab Externadista | Discovery … Datalab Externadista | Structural UI |
| Specialized routes | Emprendedor · Startup · Empresarial · Investigación · Territorio · Internacionalización | Route variants | Prototype copy |

### D. Soluciones Emprende+ units (`extras 4.4` table)

| Unit | Focus | Status |
|------|-------|--------|
| Emprende+ Academy | Diplomado, certifications, territorial training | Prototype copy |
| Emprende+ Consulting | Maturity diagnostics, climate strategy, etc. | Prototype copy |
| Lab-TdCEe+ / Living LABe+ | Methodologies, observatories, measurement | Prototype copy |
| Datalab Externadista | BI, datathons, data sovereignty | Prototype copy; note on availability |

### E. Programas emblemáticos (`extras 4.5` table) — **editorial dummy**

| Programa | Status |
|----------|--------|
| Hult Prize Externado | **Editorial dummy** (*contenido por alimentar*) |
| ClimateLaunchpad | **Editorial dummy** |
| HUB REIN | **Editorial dummy** |
| Demo Day | **Editorial dummy** |
| Startup Huddle | **Editorial dummy** |
| Hackatones | **Editorial dummy** |
| Datathon (AI Challenge, Data Sprint, GovTech, Climate Data Challenge) | **Editorial dummy** |
| Otros activos (GEN, Semana Global, CleantechHUB, CNHP, Maratón, Diplomado, Datalab, Lab-TdCEe+, Observatorio Empresarial) | **Editorial dummy** |

### F. Innovation modalities (`extras 4.3`)

Organizacional, Educativa, Social, Pública, Tecnológica, Empresarial, Ecoinnovación, Territorial — all prototype definitional copy.

### G. Observatorio de la Tierra components (`extras 4.6`)

| Component | Spanish | Function (prototype) | Status |
|-----------|---------|----------------------|--------|
| Five lenses | Ambiental, Urbana, Rural, Ciudadana, Del mercado | Analytical frames | Structural UI + copy |
| Carapulica | Carapulica | Collaboration narrative | Prototype copy |
| Hélice del Observatorio | Hélice del Observatorio | Governance / startup helix | Prototype copy |
| Círculo de invitación | Círculo de invitación | Local actors (unconfirmed) | **Unverified membership** |
| REIN Hubs | REIN Hubs | Sole cohort route | **Requires confirmation** per note |
| Five palancas | Cooperación internacional; Innovación y experimentación; Investigación…; Entrada al mercado…; Problema del corporativo… | Leverage themes | Structural UI |
| Datalab entornos (×4) | vitrina pública; living lab cerrado; producto cliente; datathon | Data environments | Prototype copy |
| Data layers L1–L3 | brutos / limpios / listos para pregunta | Data maturity | Prototype copy |
| Evidence table | Experimentación, Adopción, Gobernanza… | Publication criteria | Prototype copy |
| Earth Data Week | Earth Data Week | Public moment | **Conditional** (*sujeto a programación y acuerdos*) |

### H. Territorial process (`D.steps` — seven steps)

Comprender → Anticipar → Construir futuros → Estructurar → Movilizar → Experimentar → Apropiar y escalar (each with capacity + expected outcome strings in JS).

### I. Fund administration modalities (`extras 5.4`)

Administración institucional directa; Operación técnica con administración externa; Ejecución compartida — with fiduciary caveats in note.

### J. CEE strategic axes (`ceePanel` / `4.1`)

Desarrollo Empresarial; Innovación y Transferencia de Conocimiento; Inteligencia Artificial y Ciencia de Datos; Desarrollo Territorial e Internacionalización (+ proposed funds line).

---

## (d) Visual, brand, and embedded media

### CSS custom properties (`:root`)

| Token | Hex | Usage in prototype |
|-------|-----|-------------------|
| `--forest` | `#06452e` | Table headers, active steps/pills |
| `--deep` | `#032e20` | Brand bar, hero, dark sections |
| `--olive` | `#4a761d` | Title band, buttons, links |
| `--lime` | `#91bf42` | Accents, nav underline, dropdown top border |
| `--ink` | `#17352a` | Body text |
| `--muted` | `#52665e` | Secondary text |
| `--paper` | `#f6f7f2` | Alt section background |
| `--line` | `#dae4da` | Borders |
| `--blue` | `#17495c` | Lens / helix SVG fills |

Additional non-token colors appear inline (e.g. brandmark `#005033`, focus `#e9a550`, badge `#e8803c`, lens palette `#537b29`, `#2f6950`, `#467f84`, `#244a36`).

**CleantechHUB brand (`#2D6A4F`, `#1B4332`, `#95D5B2`):** **not used.** Visual identity is Externado-green / institutional prototype.

### Typography and layout tokens

- **Fonts:** `Arial, Helvetica, sans-serif` (body); **Georgia** for Externado wordmark only.
- **Scale:** `clamp()` for `h1`/`h2`; section padding `76px` (48px mobile); `.wrap` max-width **1310px**, horizontal padding **42px** (23px mobile).
- **Grids:** 3-column tiles; 2-column split/banner; 7-column process (collapses to 4 then 2).

### Logo and partner branding

| Brand | Present? |
|-------|----------|
| Universidad Externado (text logo in `brandmark`) | Yes |
| CleantechHUB / CTH visual mark | **No** |
| Dual-logo Observatorio page | **No** |

### Embedded JPEG inventory (`D.imgs`)

| Key | Decoded bytes | Dimensions | SHA-256 (prefix per source placeholder) | Used in (alt text) | Visual content |
|-----|---------------|------------|----------------------------------------|--------------------|----------------|
| `community` | 152,121 B | 1280×720 | `9b8d14fbbeb7…` | `4.6` split photo; mapping workshop illustration | **[PENDIENTE]** |
| `rural` | 244,491 B | 1280×720 | `ed2c333b0e06…` | Home external horizon; `5.1` article | **[PENDIENTE]** |
| `lab` | 146,866 B | 1280×720 | `f05c170f0a44…` | Home internal horizon; CEE banner; articles `4.1`/`4.6`/`2.x`/`3.3` | **[PENDIENTE]** |
| `campus` | 47,350 B | 836×423 | `00ffcedc15ac…` | Hero `--hero` background | **[PENDIENTE]** |

Caption on home: images are illustrative from *Observatorio de la Tierra V3 technical document* and **not accredited projects**.

---

## (e) Integration hooks for AM10-06 and AM10-07

### AM10-06 — Observatorio de la Tierra paper v2 (due 14 Dec, CEE Externado)

1. **Governance section — replace operator language:** Delete or rewrite `4.6` sentences on CTH **«operación de Datalab»** and CEE **«Operación especializada»** in the actors table; substitute **strategic guarantor** roles per 9 Dec agreements (SOURCES: agreement baseline `am-20-lineup.md` L38–40).
2. **Insert external committee:** New subsection listing APC, Impulsa, MinCiencias, DNP, GIZ, Fontur; quarterly rhythm; Andrés Ortega exclusion explicit in annex if needed.
3. **Host + partner:** Elevate Externado *casa académica* and CTH **strategic partner** to paper front matter; add **dual-logo web page** requirement (absent in DID prototype).
4. **Thematic spine:** Map five lenses to agreed themes (climate, technology, housing) and add **sustainable tourism as entry** — not in HTML Observatorio copy.
5. **Reuse with edits:** Tagline *«OBSERVA. ACTÚA. TRANSFORMA.»*; lens/tagline *«La colaboración es la lente…»*; multinivel / transitions paragraph from `D.content["4.6"]`; evidence L1–L3 and publication criteria table — mark as **technical appendix**, not approved policy.
6. **Do not import:** `4.5` dummy programme rows; REIN-only cohort claim until confirmed; Carapulica / Círculo names without institutional validation; Earth Data Week dates; any **V3** client/territory references blocked by `note()`.
7. **Differentiate observatories:** Keep distinction between **Observatorio de la Tierra** and **Observatorio Empresarial Emprende+** (`D.cee` row) — already in prototype note.
8. **Living Labs / Mompox:** Paper should add first territorial digital-twin case per prior EO framing; prototype only mentions Living LABe+ generically.

### AM10-07 — Access map (due 16 Dec; guarantor not operator)

1. **Seed actor map from prototype:** Start from `D.actors` (Academia, Estado, Empresas y startups, Sociedad civil, Cooperación internacional, Dirección, CEE) then **layer national agencies** missing today: **DNP, MinCiencias, APC, Impulsa, GIZ, Fontur** (committee list from agreements).
2. **Territorial aliases:** `5.1` / `D.cee` string mentions **RAP, APC Colombia, gobiernos, cámaras, agencias regionales, cooperación, CleantechHUB e Innovalab** — use as **candidate edges**, not verified MOUs.
3. **REIN / CleantechHUB / ClimateLaunchpad:** Programme entries in `4.5`–`4.6` support **pathways to market** narrative; access map should show CTH/APC/Impulsa as **guarantor conveners**, not programme operators.
4. **Proposed APC + Impulsa strategic meeting:** Prototype does not schedule it — AM10-07 should add as **first committee-class convening** aligned with quarterly committee design.
5. **RAPs:** Explicit in territorios copy; map RAP channels separately from MinCiencias/DNP federal lines.
6. **Risk flag for map authors:** Any copy implying CEE executes Observatorio operations should be struck (conflicts with guarantor framing).

---

## Checker notes

- All numeric and hash claims trace to `SOURCES.md`.
- Image **subject matter** not asserted; marked **[PENDIENTE]** per ticket.
- Sub-product taxonomy gap flagged for Gideon (AM-1).

**Awaiting Gideon's approval** before external share, publish, or merge beyond draft PR review.