# Hands report — Datatón 2027 · Manizales Más

**Branch:** `cursor/datathon-2027-manizales-mas-fa26`  
**Slug:** `datathon-2027-manizales-mas`  
**Audience:** Marcela Escobar · Manizales Más  
**Lane:** `decks/datathon-2027-manizales-mas/` only · **gated:** `true` · **no deploy**

## Deliverable

Reveal deck (Spanish) proposing a Q1 2027 territorial Datatón in Manizales / Eje Cafetero, co-hosted with Manizales Más, with illustrative challenges using public Caldas data layers.

## Build

| Step | Result |
| --- | --- |
| `tools/reveal/outline.sh --force deck.yaml` | 15 slides |
| `tools/reveal/build.sh` (via outline) | PDF `datathon-2027-manizales-mas.pdf` |
| `CHROME_PATH=google-chrome-stable tools/reveal/lint.sh` | **OK** |

## SOURCES

All Manizales Más claims tied to public URLs in `SOURCES.md`. No unreleased AuRA or Manizales Más internal metrics.

## HITL

Copy marked **Awaiting Gideon's approval** in speaker notes. Public publish requires Gideon GO + Infra Caddy route.

## Brief file

Ticket referenced `/workspace/datathon-desk/deck-brief-q1-2027.md` — **not present** on this VM. Outline inferred from ticket header + `reveal-deck-build` + public research.