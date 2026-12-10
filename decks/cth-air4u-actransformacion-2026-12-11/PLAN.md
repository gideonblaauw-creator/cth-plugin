# Plan — Datalab × Air4U × AC Transformación (11 dic 2026)

## Audience

Three partners in the planning session on **Friday 11 December 2026, 10:00–12:00**, at **Cámara Colombo-Holandesa (Virey)**:

- **CleantechHUB Datalab** (Gideon Blaauw)
- **Air4U**
- **AC Transformación** (AC Consultores)

## Goal

Agree the shared **two-phase model** and the **Q1 2027 air pilot**, and leave the room with **slide 10 decisions** made: workshop venue and date, **1–3** pilot clients, owners for the call for applications, and pending inputs.

## Recipient

Shown live in the room by Gideon; then sent as a **PDF** to Air4U and AC Transformación participants.

## Constraints

- Spanish; CTH reveal.js house style (`tools/reveal`, clone of live `decks.cleantechhub.net/cth-clp26` format).
- **Gated:** `deck-meta.json` stays `gated: true`; no merge, no public deploy.
- Facts **only** from Granola note `not_5vjkvorkl8u3js` (3 Dec 2026). Allowed figures: **1–3** clients, **25–30** people, **30–60** days, **~2** weeks.
- Hero images: full visibility (no scrim/blur/overlay); **no photos of people or teams**.
- **12 slides** (AC-08 extends PR #245) → PDF **12** pages.

## Slide map (deck.yaml → source)

| # | Type | Content | Granola source |
|---|------|---------|----------------|
| 1 | cover | Título sesión, socios, fecha/lugar | Pilot Plan · in-person session 11 Dec |
| 2 | contents | Seis bloques de agenda | Derived from deck arc |
| 3 | partner-cards | Roles Datalab, Air4U, AC Transformación | Participants and Context; Andrea's Fit |
| 4 | process | Modelo dos fases + carta de sostenibilidad | Proposed Collaboration |
| 5 | key-facts | Piloto Q1: con Air4U, 1–3 clientes, solo aire | Pilot Plan |
| 6 | process | Ciclo: reto → mesa → sandbox 30–60 días → reporte | Pilot Plan · full cycle |
| 7 | timeline | 11 dic, convocatoria ene (~2 sem), taller 25–30, Q2 escala | Pilot Plan; Workshop format |
| 8 | offer | Taller: 25–30, Externado (por confirmar), respaldo Cámara | Workshop format |
| 9 | ecosystem | Ruta Q2: Pacto Global, cámara, binacionales, gremios | Pilot Plan · Q2 ambition |
| 10 | title-bullets | Decisiones de hoy (5 ítems) | Next Steps + slide 10 brief |
| 11 | closing | Siguientes pasos · CleantechHUB | Next Steps |

## Facts dropped (not on outline or unsupported)

- Biographical detail (Andrea 5 años, Forbes, Miguel 6 años startup, tecnologías ozone/nanofiber, etc.) — not needed for planning deck.
- Data Lab three-source walkthrough and pharma logistics near El Dorado — rich context, omitted to keep deck tight.
- Gideon framing quotes (“governance surfaces gaps”, “decision-makers at the top”) — not in outline.
- Emission reduction range **20–50%** — **excluded** (not in allowed figure list).
- Action-item due dates marked UNKNOWN — captured only where slide 10 lists pending inputs.
- Andrea bringing sustainability specialist to 11 Dec — operational, not on slide list.

## Open points (do not block build)

- Externado workshop venue: Gideon to confirm (Granola).
- WhatsApp group owner: UNKNOWN in notes.
- Convocatoria owners: to be decided in room (slide 10).
- Partner logos Air4U / AC Transformación: not in repo; cards use CTH logo + text-only placeholders for layout.

## Done when

1. `tools/reveal/outline.sh decks/cth-air4u-actransformacion-2026-12-11/deck.yaml` exits 0.
2. `tools/reveal/lint.sh cth-air4u-actransformacion-2026-12-11` exits 0.
3. PDF has **11** pages; `review/slide-01.png` … `slide-11.png` committed.
4. Draft PR only under `decks/cth-air4u-actransformacion-2026-12-11/`.