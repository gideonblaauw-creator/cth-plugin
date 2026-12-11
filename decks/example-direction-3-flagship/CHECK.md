# CHECK — Direction 3 flagship example (REIN YIR 2026)

**Source deck:** `https://decks.cleantechhub.net/rein-yir-2026/`  
**Verified data:** `data/kpis.json` (chapter citations per figure)

## Playwright QA (1920×1080)

Run:

```bash
cd decks/example-direction-3-flagship/review
npm install playwright sharp --no-save
npx playwright install chromium
node verify-and-capture.mjs
```

Latest run: all checks passed (`review/metrics.json` when generated locally). Contact sheet **> 400 KB**.

| Check | Result |
|-------|--------|
| No horizontal/vertical overflow | Pass |
| Cover mist reveal (button) | Pass |
| 3D Overview (`O` / HUD) | Pass |
| Ecosystem canvas zoom (2+ hubs) | Pass |
| Source drawer in viewport | Pass |
| EN → ES (no bilingual leak) | Pass |
| Reader mode (10 slides) | Pass |
| `?rm` / `?still` fallbacks | Pass |
| Zero KPI `0` placeholders | Pass |
| Console errors | Pass |

## Artifacts

- `review/slide-01.png` … `slide-10.png`
- `review/contact-sheet.png`
- `review/interactive-proof.png`