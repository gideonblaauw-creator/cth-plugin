# SOURCES — FIBRA meeting deck outline (FB-09)

**Deck:** `decks/fibra-2026-12-11/deck.yaml`  
**Run:** FB-09 · **Call:** Fri 11 Dec 2026 09:30–10:00 COT · Valentina Marschik & Kerry Bannigan (PVBLIC)  
**Prepared:** 10 Dec 2026 (COT) · Internal outline — **Awaiting Gideon's approval** before external send.

---

## Wave 1 inputs (repo mirrors)

| Run | Branch | File | Role in deck |
|-----|--------|------|----------------|
| FB-04 | `origin/cursor/fibra-fb04-source-dossier-dbac` | `runs/fibra-2026-12-10/source-dossier.md` | Agreements, canonical figures, open decisions, sponsor waves |
| FB-07 | `origin/cursor/fb-07-accelerator-map-2897` | `runs/fibra-2026-12-10/accelerator-to-fibra-map.md` | OP1–OP6 process slide |
| FB-05 | `origin/cursor/fb-05-benchmark-latam-0121` | `runs/fibra-2026-12-10/benchmark-latam.md` | Data-table LatAm rows |
| FB-06 | `origin/cursor/fibra-fb-06-benchmark-global-8f1e` | `runs/fibra-2026-12-10/benchmark-global.md` | Data-table global rows + EU EPR |

---

## Canonical external figures (stat-band only)

| Figure | Source | sha256 / pointer |
|--------|--------|------------------|
| US$42.2M capital mobilised | `REIN-FIBRA-factsheet-valentina-2026-11-26-v3b.pdf` | `39dae00b1efba997f639c5e06d74cc0db0adc291cdb0defddf3ee90ae7c09f92` |
| 23 deals · 13 ventures | Gideon 26 Nov send in `gmail-digest.md` + v3b | PDF body prints **21** deals — deck flags inconsistency |
| Up to 4.3M t CO₂e lifetime (central ~2.6M t; ~125k t/yr) | v3b PDF | same |
| ~1,000 green jobs | v3b PDF | same |
| 5 hubs; ~1,400 participants | v3b + Gideon 26 Nov email | Spoken in stat-band notes (schema max 4 tiles) |

### Do not use in deck copy

- 5M+ t CO₂, 1,500+ jobs, 6,000+ ecosystem actors  
- 25 Nov v2 US$33M / 21-deal draft  
- PVBLIC Canva $30M+ / $23M+ / $15M+ mix  
- Internal rows from `deals-expanded.md`, `co2-estimates.INTERNAL-ONLY.md`  
- REIN Hubs portfolio dollar amounts (handbook rule)

---

## Programme & sponsor references

| Topic | Source |
|-------|--------|
| 16-week · 10 ventures · four tracks · five hub countries | `FIBRA_Founding_Partner_2026-10-08.html` / invitation PDF (FB-04 pack manifest) |
| Supporting vs Founding rename | Kerry 6 Dec 2026 · `gmail-digest.md` thread `1a1cb10e7384c19c` |
| Platinum naming sponsor (2–3 yr) | Gideon 12 Nov 2026 · same thread |
| 61 leads · Wave 1=29 · Wave 2=22 · Parked=10 | Gideon 5 Dec · `v2-summary.md` / Monday board |
| Accelerator structure link | Gideon 9 Dec · `https://programs.cleantechhub.net/share/cpvkca2tvt/p/programa-de-aceleracion-fPeH8D7G8Y` |

---

## Benchmark URLs (data-table)

LatAm programme pages: see FB-05 SOURCES table (S01–S19).  
Global programme pages: see FB-06 SOURCES table (S01–S28).

EU EPR framing: `https://environment.ec.europa.eu/news/revised-waste-framework-directive-enters-force-2025-10-16_en` (retrieved 2026-12-10 per FB-06).

---

## Build (FB-10)

```bash
cd tools/reveal && npm ci
./outline.sh --force ../../decks/fibra-2026-12-11/deck.yaml
node ../../decks/fibra-2026-12-11/apply-fibra-brand.mjs
./build.sh fibra-2026-12-11
./lint.sh fibra-2026-12-11
```

REIN identity: `assets/rein-fibra-skin.css` + `apply-fibra-brand.mjs` (credit: **REIN Hubs · with CleantechHUB**). Re-run the brand patch after any `outline.sh --force` refresh.

Outputs: `index.html`, `fibra-2026-12-11.pdf` (12 pages), `dist/` (local preview; gitignored).

## Run metadata

| Item | Value |
|------|--------|
| Notion | `https://app.notion.com/p/432dfee50be981fc842dfa7bcbddce02` |
| Control (outline) | `decks/fibra-2026-12-11/fb-09.asset.control.json` |
| Control (built deck) | `decks/fibra-2026-12-11/fb-10.asset.control.json` |
| Validator | `tools/reveal/lint.sh fibra-2026-12-11` |

---

*Maker ≠ checker (FB-13). Nothing sent, posted, or published.*