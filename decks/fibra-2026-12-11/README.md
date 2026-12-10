# FIBRA partner deck · 11 Dec 2026

Scroll-story HTML deck (editorial layout aligned with `rein-yir-2026` on decks.cleantechhub.net). Copy source: `deck.yaml`.

`deck-meta.json` → `"gated": true` is a **label only**. Enforcement is Caddy + oauth2-proxy on the decks server.

```bash
python3 ../_templates/export-deck-pdf.py \
  --index index.html \
  --pdf fibra-2026-12-11.pdf \
  --mode scroll
```

Outputs: co-located `index.html` + `fibra-2026-12-11.pdf` (12 A4 landscape pages).
