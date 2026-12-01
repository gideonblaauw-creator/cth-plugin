# datalab-engine-scene

Territory-driven **360° skyline orbit** clips for CleantechHUB Datalab (Strategy 3). Reads `decks/datalab-free-twin/**/territory.json`, renders extruded buildings and scenario layers under **headless Chromium + SwiftShader** (CPU only).

## Constraints (Lane A)

- No GPU, no Cesium ion, no API keys — OSM raster, public GeoJSON, ellipsoid or flat ground only.
- **No Terrarium `raster-dem` terrain** in the engine MapLibre path (VPS lesson: label mirroring / black frames).
- On-screen caption: **Simulación ilustrativa / Illustrative simulation**.

## Scenarios

| Territory | Layer |
|-----------|--------|
| Mompox | Flood water `#69B5FA` @ 0.7, buildings `#EDE6D6`, rise 0→3 m |
| Bolívar (Baviera) | Gaussian plume cone, wind 315°, green `#669348` (future shot JSON) |

## Quick start

```bash
cd tools/datalab-engine-scene
npm install
npm run bench          # 10 frames × 3 engines → bench-out/bench-table.json
node render.mjs        # 6 s Mompox proof (engine from bench pick)
node render.mjs --engine maplibre --out ./out/proof
```

Requires `ffmpeg` on PATH. Outputs stay under `out/` (gitignored); copy artifacts to `/opt/cursor/artifacts` for Cloud Agent upload.

## Bench candidates

1. **cesium** — CesiumJS, OSM imagery, ellipsoid, GeoJSON extrusions  
2. **three** — OSM-coloured ground, extruded footprints, water plane  
3. **maplibre** — flat OSM raster + `fill-extrusion` (production-twin baseline)

Pick rule: zero black frames; prefer **maplibre** if within 8% of the fastest mean s/frame.

## Related

- [`tools/twin-render`](../twin-render/) (PR #201) — live MapLibre twin capture  
- [`docs/datalab/sim-video-strategy.md`](../../docs/datalab/sim-video-strategy.md) (PR #204)  
- [`decks/datalab-free-twin/`](../../decks/datalab-free-twin/) — `territory.json` schema