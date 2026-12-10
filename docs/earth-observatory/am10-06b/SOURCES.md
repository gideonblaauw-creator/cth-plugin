# SOURCES — AM10-06b

Trace register for `AM10-06b-externado-html-review-brief.md`, `asset.control.json`, and `run.v5.json`.  
**Primary source file:** `direccion-innovacion-desarrollo-externado.html` (as supplied in ticket AM10-06b; path on box: `/workspace/nightly-lanes/2026-12-10/eo-sources/direccion-innovacion-desarrollo-externado.html`).  
**Agreement baseline:** `am-20-lineup.md` L38–40 (text from ticket context, 10 Dec 2026).

Selectors refer to keys/functions in the embedded `<script>` unless noted as HTML/CSS.

| Brief claim / value | Source | Selector / key / reference |
|---------------------|--------|---------------------------|
| Source file byte size **851,413** | Ticket AM10-06b + HTML metadata | Ticket **Constraints** / Source HTML header |
| Source SHA-256 **48c6c2512b831185c6b726dc6125342cfa57bb2a83c3e541e78051316d803b79** | Ticket AM10-06b | Source HTML header |
| Document title **Dirección de Innovación y Desarrollo \| Externado** | HTML | `<title>` |
| `lang="es"` | HTML | `<html lang="es">` |
| DID title band copy | HTML | `.titleband h2`, `.titleband small` |
| Hero tagline **Construimos futuros. Transformamos realidades.** | JS | `function home()` hero `h1` |
| PDI **2026–2030** in hero | JS | `home()` hero `p` |
| Footer prototype disclaimer Dec **2026** | HTML | `footer` `<small>` |
| Badge **Prototipo · Propuesta para validación** | HTML | `div.badge` |
| Five nav pillars (Spanish titles) | JS | `D.nav` array |
| 27 leaf pages `1.1`–`5.7` titles | JS | `D.nav[*][1][*]`, `title(id)` |
| Hash router `inicio` / `#1.1` pattern | JS | `render()`, regex `/^([1-5])(\.[1-7])?$/` |
| `main#app` JS render | JS | `$('#app').innerHTML=…` in `render()` |
| Nav injected into `#nav` | JS | `function nav()` |
| Sticky subnav `z-index:20` | CSS | `.subnav` |
| `aria-label="Navegación de la Dirección"` | HTML | `nav.subnav` |
| `aria-expanded` on nav buttons | JS | `toggleNav`, `closeNav` |
| Escape closes nav | JS | `keydown` listener `e.key==='Escape'` |
| Focus outline **#e9a550** | CSS | `button:focus-visible,a:focus-visible` |
| Breakpoints **900px**, **560px** | CSS | `@media(max-width:900px)`, `@media(max-width:560px)` |
| `prefers-reduced-motion` | CSS | `@media(prefers-reduced-motion:reduce)` |
| `.wrap` max-width **1310px** | CSS | `.wrap` |
| `.wrap` horizontal padding **42px** (default) | CSS | `.wrap{max-width:1310px;margin:auto;padding:0 42px}` |
| `.wrap` horizontal padding **23px** (mobile ≤900px) | CSS | `@media(max-width:900px){.wrap{padding:0 23px}}` |
| Section padding **76px** / **48px** mobile | CSS | `.section`, `@media 900px` |
| Lens SVG fill **#537b29** (lens index 0, Ambiental) | CSS/JS | `lenses()` — `fill="${['#537b29','#17495c','#2f6950','#467f84','#244a36'][i]}"` |
| Lens SVG fill **#2f6950** (lens index 2, Rural) | CSS/JS | `lenses()` fill array index 2 |
| Lens SVG fill **#467f84** (lens index 3, Ciudadana) | CSS/JS | `lenses()` fill array index 3 |
| Lens SVG fill **#244a36** (lens index 4, Del mercado) | CSS/JS | `lenses()` fill array index 4 |
| `--forest` **#06452e** | CSS | `:root{--forest:#06452e;…}` |
| `--deep` **#032e20** | CSS | `:root` |
| `--olive` **#4a761d** | CSS | `:root` |
| `--lime` **#91bf42** | CSS | `:root` |
| `--ink` **#17352a** | CSS | `:root` |
| `--muted` **#52665e** | CSS | `:root` |
| `--paper` **#f6f7f2** | CSS | `:root` |
| `--line` **#dae4da** | CSS | `:root` |
| `--blue` **#17495c** | CSS | `:root` |
| Brandmark background **#005033** | CSS | `.brandmark` |
| Badge orange **#e8803c** | CSS | `.badge` |
| Body font Arial | CSS | `body{…font-family:Arial,Helvetica,sans-serif` |
| Wordmark font Georgia | CSS | `.brandmark strong/small` |
| `h1` clamp **38px–82px** | CSS | `h1{font-size:clamp(38px,5.5vw,82px)` |
| Observatorio tagline **OBSERVA. ACTÚA. TRANSFORMA.** | JS | `D.content["4.6"][0]` |
| Collaboration lens quote | JS | `D.content["4.6"][1]` |
| Partnership **Universidad Externado… y CleantechHUB** | JS | `D.content["4.6"][2]` |
| `4.6` extras: casa académica / CTH custody / CEE REIN | JS | `extras('4.6')` paragraph + tables |
| Actor **CEE · Operación especializada** | JS | `D.actors[6]` |
| Five lenses titles + descriptions | JS | `D.lenses` |
| Seven process steps | JS | `D.steps` |
| CEE four axes **2027–2030** | JS | `D.content["4.1"]`, `ceePanel()` |
| CEE pills list (11 items) | JS | `D.cee` |
| Twelve Emprende+ stages ending **Datalab Externadista** | JS | `extras('4.2')` grid |
| Six specialized routes string | JS | `extras('4.2')` `<p>` |
| Soluciones table four units | JS | `extras('4.4')` `table([...])` |
| Programas table **Contenido por alimentar** | JS | `extras('4.5')` rows |
| Home caption non-accredited images | JS | `home()` `.caption` |
| Illustrative V3 Observatorio images | JS | `home()` caption text |
| `4.6` note: no clients/partners/dates; REIN confirmation | JS | `extras('4.6')` final `note()` |
| Círculo de invitación membership disclaimer | JS | `extras('4.6')` table row |
| REIN Hubs sole cohort route | JS | `extras('4.6')` table row |
| Datalab four entornos + L1–L3 | JS | `extras('4.6')` paragraphs |
| Earth Data Week conditional | JS | `extras('4.6')` **Fundamento · Piloto · Escala** |
| Territorios string: RAP, APC Colombia, CleantechHUB | JS | `D.cee[4][1]` |
| CleantechHUB in `4.5` content list | JS | `D.content["4.5"][1]` |
| ClimateLaunchpad in programmes | JS | `D.content["4.5"]`, `extras('4.5')` |
| Footer link **#4.6 Observatorio de la Tierra** | HTML | `footer` anchor |
| JPEG `community` **152,121 B**, **1280×720**, sha256 prefix **9b8d14fbbeb7** | Ticket HTML placeholder | `D.imgs.community` metadata comment |
| JPEG `rural` **244,491 B**, **1280×720**, sha256 prefix **ed2c333b0e06** | Ticket placeholder | `D.imgs.rural` |
| JPEG `lab` **146,866 B**, **1280×720**, sha256 prefix **f05c170f0a44** | Ticket placeholder | `D.imgs.lab` |
| JPEG `campus` **47,350 B**, **836×423**, sha256 prefix **00ffcedc15ac** | Ticket placeholder | `D.imgs.campus` |
| Image alt strings (mapping, rural, lab, campus) | JS | `photo()` calls in `home()`, `extras` |
| Photo visual subjects | — | **[PENDIENTE]** (ticket constraint) |
| Full JPEG SHA-256 (64-char) | — | **[PENDIENTE]** (ticket supplies truncated prefixes only) |
| Andrés Ortega mention | HTML/JS search | **Absent** — no row in `D` |
| External committee APC, Impulsa, MinCiencias, DNP, GIZ, Fontur quarterly | `am-20-lineup.md` | **L38–40** (ticket context) |
| Externado host, CTH strategic partner, dual logos | `am-20-lineup.md` | **L38–40** |
| Themes climate / technology / housing; tourism entry | `am-20-lineup.md` | **L38–40** |
| Guarantor not operator | `am-20-lineup.md` | **L38–40** |
| AM10-06 due **14 Dec** | `am-20-lineup.md` | **L38** (ticket context) |
| AM10-07 due **16 Dec** | `am-20-lineup.md` | **L39–40** (ticket context) |
| Prior EO white paper framing (Mompox, five intelligences) | Ticket AM10-06b | **Context** paragraph |
| CTH brand colors **#2D6A4F** etc. | CTH skill / ticket | Not present in HTML — contrast only |
| `sub_product: ideation` taxonomy gap | Ticket AM10-06b | **Risks §1** |
| `asset_map` path | Ticket AM10-06b | **Done when §4** → `asset.control.json` |
| `control_version: "1"` | Ticket AM10-06b | Done when §4 |
| `run_id: "AM10-06b"` | Ticket AM10-06b | Done when §5 |
| `hitl_gate` exact string | Ticket AM10-06b | Done when §5 |
| `maker.model` / `maker_model` **composer-2.5** | Ticket AM10-06b | Control + run specs |
| Count **27** leaf nav pages | Derived | `D.nav` sum of subsection lengths (=4+7+4+6+7) |
| Count **11** CEE pills | Derived | `D.cee.length` |
| Count **7** process steps | Derived | `D.steps.length` |
| Count **5** lenses | Derived | `D.lenses.length` |
| Count **7** actors | Derived | `D.actors.length` |
| Count **4** embedded JPEGs | Ticket + `D.imgs` keys | `community`,`rural`,`lab`,`campus` |
| Housing theme explicit in HTML | JS review | **[PENDIENTE]** — no verbatim **vivienda/housing** in Observatorio copy |
| Sustainable tourism explicit | JS review | **[PENDIENTE]** — not found verbatim |
| Mompox / digital twin in HTML | JS review | **Absent** in supplied HTML |