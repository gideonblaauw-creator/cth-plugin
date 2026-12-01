# Cached Mompox open data

`mompox-buildings.geojson` and `mompox-flood-levels.geojson` are copied from the public production twin (`datalab.cleantechhub.net`, ODbL/OSM-derived). Regenerate only when the twin data changes; do not commit files larger than ~300 KB without review.

```bash
curl -sS -o mompox-buildings.geojson \
  'https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/buildings.geojson'
curl -sS -o mompox-flood-levels.geojson \
  'https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/flood-levels.geojson'
```