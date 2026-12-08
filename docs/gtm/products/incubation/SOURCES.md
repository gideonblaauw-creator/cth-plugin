# Sources — Programa de Incubación (P3-23 J2)

Product copy and figures come only from staged Docmost text extracts in the P3-23 bundle (`src/incubation*.txt`). Programme calendar dates in those extracts refer to a **2024 cohort** and are **not** presented on the pages as current availability.

## Image provenance

| Asset | Path | Source | Notes |
| --- | --- | --- | --- |
| Hero (abstract) | `assets/img/hero-03.jpg` | GreenTec project one-pagers v4.1 baseline (`baseline/img/hero-03.jpg`) | Abstract v2 art; no people (ticket §3, §6 rule 8). |
| CleantechHUB logo (dark panel) | `assets/img/logo-white.png` | v4.1 baseline | Wordmark on hero scrim. |
| CleantechHUB logo (formal) | `assets/img/logo.png` | v4.1 baseline | Copied for asset parity; used on REIN chip context via REIN file. |
| REIN Hubs logo | `assets/img/rein-logo.png` | v4.1 baseline | REIN variant header chip. |

## Figures on the pages

| Figure (both brand HTML + PDF) | Claim type | Source |
| --- | --- | --- |
| 8 mentorías 1-a-1 | source | `src/incubation-componentes.txt` — "8 sesiones de mentoría 1-a-1" |
| 4 días bootcamp | source | `src/incubation-componentes.txt` — "Bootcamp Intensivo: 4 días" |
| Top 3 (finales) | source | `src/incubation-componentes.txt` — competencia por Top 3; final nacional y regional |
| 4 países (Colombia, Guatemala, Costa Rica, Perú) | source | `src/incubation.txt` — foco Colombia; expansión documentada a Guatemala, Costa Rica y Perú (texto original menciona 2024 como año de expansión; no mostrado como vigente en la página) |
| Impacto climático / ODS | source | `src/incubation-paraquien.txt`, `src/incubation-porque.txt` |
| Fases del slider (formación, bootcamp, mentorías, pitch, finales) | source | `src/incubation-componentes.txt` |
| Enlaces ClimateLaunchpad, CleantechHUB, Programas / PVBLIC REIN | source | `src/incubation.txt` (climatelaunchpad.org); cleantechhub.net en extracto; PVBLIC REIN URL pública |

## Historical programme data (sources only — not on page as current)

| Item | Source | Note |
| --- | --- | --- |
| Convocatoria Marzo 1 – Mayo 10, 2024 | `src/incubation-fechas.txt` | Cohorte histórica |
| Selección Mayo 13–19, 2024 (página origen decía "2014", typo) | `src/incubation-fechas.txt` | Typo en Docmost; no reproducido en página |
| Cupos Colombia 20; otros países 10–15 | `src/incubation-fechas.txt` | 2024; no mostrado como cupos actuales |
| Calendario bootcamp / mentorías 2024 | `src/incubation-componentes.txt` | Meses 2024 en fuente; omitidos en UI |

## [POR CONFIRMAR]

| Gap | Why |
| --- | --- |
| URL pública Docmost share específica de Incubación | El ticket lista share root para Ideación, no un enlace único verificado para Incubación en el bundle J2. |
| Fotografía de sede vacía (alternativa a abstracto) | Manifest 6b (Guatemala Landívar Innovation Lab) no está en el bundle; se usó hero abstracto v4.1. |
| Idioma definitivo de product pages (ES / EN / ambos) | Pregunta abierta para Gideon (ticket §1, §6). |
| Cupos y fechas de la próxima convocatoria | No figuran en fuentes públicas del bundle; fechas 2024 son históricas. |

## Layout and CSS

| Item | Source |
| --- | --- |
| `assets/onepager.css` | Copia de `baseline/assets/onepager.css` (v4.1) con extensiones locales para pestañas, slider y reglas `@media print` para ocultar controles interactivos. |
| `assets/fonts/OpenSans-*.ttf`, `TitilliumWeb-Bold.ttf` | Google Fonts upstream (Open Sans, Titillium Web) — embebidos para export PDF (`pdffonts` → Open Sans). |

## Forbidden-word discipline

Regla 11 del ticket: sin GreenTec, Thomas, clientes nombrados, rutas internas, precios ni metadatos prohibidos en HTML, texto PDF ni nombres de archivo de entrega.