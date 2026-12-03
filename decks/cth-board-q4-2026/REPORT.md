# Board deck Q4 2026 — build report (v1)

**Branch:** `deck/cth-board-q4-2026`  
**Built:** 2026-12-03 (Cloud Agent maker)  
**Wireframe:** `/opt/claude-files/Projects/Advisory-Board/08-board-deck-q4-2026/WIREFRAMES-approved-2026-12-03.txt`

## Build outputs

| Artifact | Path |
|----------|------|
| HTML + assets | `decks/cth-board-q4-2026/` |
| Static dist | `decks/cth-board-q4-2026/dist/` |
| PDF | `decks/cth-board-q4-2026/cth-board-q4-2026.pdf` |
| Slide PNGs | `decks/cth-board-q4-2026/review/slide-NN.png` |

**PDF page count:** 20 (decktape)  
**Slide count:** 20 (Reveal `section` count)

**Lint:** `tools/reveal/build.sh` exit 0; `tools/reveal/lint.sh` overflow step failed on this worker (`google-chrome-stable` missing; Chromium used for PNG capture instead). Presentations desk should re-run lint where Chrome is configured.

**Certification:** Not self-certified PASS — awaiting Gideon / Presentations review before the board session.

## Slide list

| # | ID | `data-cth-type` | Primary source |
|---|-----|-----------------|----------------|
| 1 | Cover | cover | Invite AB 03DEC26; report v9.2 intro |
| 2 | Agenda | contents | 13-item agenda wireframe s1 |
| 3 | 01 | title-bullets / media | Report §2 MubOn |
| 4 | 02 | media-proof | Report §3 CLP |
| 5 | 03 | title-bullets | Brief Growth §4 |
| 6 | 04 | title-bullets | Report §4–5 EO |
| 7 | 05 | showcase | Report §5 Datalab |
| 8 | 06 | showcase | Report §6 Nexus |
| 9 | 07 | title-bullets | Report §7 REIN |
| 10 | 08 | title-bullets | Report §8 Academy |
| 11 | 09 | title-bullets | Report §9 Platforms |
| 12 | 10 | team-grid | Brief 16; report §10 |
| 13 | 11 | title-bullets | Report §11 Compliance |
| 14 | 12 | ecosystem | Four pillars wireframe |
| 15 | 12a | title-bullets | Sustenttia archive |
| 16 | 12b | title-bullets | Sustenttia app (not Nexus product) |
| 17 | 12c | title-bullets | Wiki / RAG wireframe |
| 18 | 12d | showcase | Datalab arc wireframe |
| 19 | 12e | chart-proof | Brief revenue map |
| 20 | 13 | title-bullets | Report Decisions section |

## Visible [PENDIENTE] markers in deck

1. Agenda — per-item times  
2. 01 — BDO MubOn / P4G close-out audit  
3. 02 — CLP quantitative sign-off; CLP event photo; working-draft ranks  
4. 03 — International fee-model check; engagement detail beyond brief  
5. 04 — Otrosí KPI homologation; Luma datathon attendance; EO white paper in pack  
6. 05 — Datathon Luma attendance; industrial pilot agreement legal review  
7. 06 — Authoritative Nexus actor export (478 reconciliation)  
8. 07 — REIN 1,200+ vs 222; hub MOUs; hub metrics 2025–26  
9. 08 — Academy LMS 2026 metrics  
10. 09 — Moodle / Odoo operations summary  
11. 10 — HR staffing transitions; operational risk matrix  
12. 11 — Formal risk matrix with legal  
13. 12a — Board-approved Sustenttia lesson  
14. 12b — Nexus-app identification; Nexus pillar reuse line  
15. 12c — Unified startup+corporate RAG narrative  
16. 12d — DataLab “startups presented to corporates” wording  
17. 12e — International draft fee check  

## Scope notes

- Only `decks/cth-board-q4-2026/` touched on branch `deck/cth-board-q4-2026`.  
- Assets duplicated from `cth-estrategia-2027` for self-contained build (same bytes as brief v3.1).  
- No deploy, no send, no Drive.