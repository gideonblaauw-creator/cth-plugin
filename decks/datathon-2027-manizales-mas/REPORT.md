# Hands report — Datatón 2027 · Manizales Más (v2)

**Branch:** `cursor/datathon-2027-manizales-mas-fa26`  
**PR:** https://github.com/gideonblaauw-creator/cth-plugin/pull/220  
**Audience:** Marcela Escobar · Manizales Más  
**gated:** `true`

## Slide list (13)

| # | type | Title (short) |
| --- | --- | --- |
| 1 | cover | Datatón 2027 · Manizales |
| 2 | statement | Valor Datatón + CTH Datalab 2027 |
| 3 | key-facts | Edición 1 verificada |
| 4 | showcase | Vitrina Datalab |
| 5 | case-cards | Ganadores |
| 6 | datathon-examples | Ejemplos Datatón 2026 (KUO vídeo + Air4U mapa en vivo) |
| 7 | process | Formato |
| 8 | focus-areas | Retos Caldas |
| 9 | ecosystem | Co-convocatoria |
| 10 | offer | Sin precio |
| 11 | timeline | Q1 2027 |
| 12 | contact | Marcela + Gideon + CTA 30 min |
| 13 | closing | Cierre + calendar URL |

## Build

```text
tools/reveal/outline.sh --force decks/datathon-2027-manizales-mas/deck.yaml
decks/datathon-2027-manizales-mas/review/apply-deck-patches.sh
tools/reveal/build.sh datathon-2027-manizales-mas
CHROME_PATH=google-chrome-stable tools/reveal/lint.sh datathon-2027-manizales-mas  → lint OK
```

## Brief

Desk brief loaded from `origin/cursor/datathon-desk-brief-0cd4:desks/datathon/DESK-BRIEF.md`. No copies outside `decks/datathon-2027-manizales-mas/`.

## Look

CLP26 / Datalab palette via toolkit theme + `assets/deck-skin.css`. No unofficial partner logos. Hero CC images in `review/image-credits.md`.