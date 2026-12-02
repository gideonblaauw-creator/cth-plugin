# Cached Mompox open data

`mompox-buildings.geojson` is copied from the public production twin (`datalab.cleantechhub.net`, ODbL/OSM-derived). **Flood levels** are regenerated locally via `node scripts/prepare-mompox-data.mjs` (AWS Terrarium DEM + river-connected fill); see `mompox-flood-audit.json`.

```bash
curl -sS -o mompox-buildings.geojson \
  'https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/buildings.geojson'
curl -sS -o mompox-flood-levels.geojson \
  'https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/flood-levels.geojson'
```