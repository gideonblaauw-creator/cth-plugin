# Mompox twin Blender pilot — data sources and licences

Pilot date: 2026-12-01. Open data only.

## Primary geography

| Item | Source | Licence / terms |
|------|--------|-----------------|
| Santa Cruz de Mompox bbox (`9.228,-74.438` → `9.255,-74.412`) | Project constant (DANE 13468) | Public fact |
| Map origin (`9.241486`, `-74.425155`) | CTH Datalab `js/site-map.js` | CleantechHUB pilot metadata |

## Buildings

| Priority | Source | Notes |
|----------|--------|-------|
| 1 | [Overpass API](https://wiki.openstreetmap.org/wiki/Overpass_API) — `building=*` ways/relations in bbox | **ODbL** — © OpenStreetMap contributors |
| 2 (fallback) | [Datalab Mompox buildings GeoJSON](https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/buildings.geojson) | OSM-derived extruded footprints prepared for the web twin; used when Overpass times out |

Height rule in `fetch_data.py`: `height` tag, else `building:levels × 3 m`, else **6 m** (2 levels × 3 m default).

## River, water, albarrada (dyke)

| Priority | Source | Notes |
|----------|--------|-------|
| 1 | Overpass — `waterway=*`, `natural=water`, `man_made=dyke` | ODbL |
| 2 (fallback) | Datalab `flood-levels.geojson` level **+2 m** polygon outline as illustrative river/flood proxy | CleantechHUB pilot layer |

## Flood scenario mesh (+2 m)

| Source | Notes |
|--------|-------|
| [Datalab flood-levels GeoJSON](https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/flood-levels.geojson) | Level `2` polygon for scenario animation |

## Terrain

| Pilot | Source |
|-------|--------|
| Flat plane | No SRTM/Copernicus fetch in this CPU pilot (disk/time budget) |

Reference relief (not loaded in Blender this run): [AWS Terrarium DEM tiles](https://registry.opendata.aws/terrain-tiles/) used by Datalab MapLibre (`s3.amazonaws.com/elevation-tiles-prod/terrarium/`).

## Datalab twin inspection (network)

From `https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/`:

- `js/site-map.js` — Terrarium DEM, OSM raster, JRC Global Surface Water, local GeoJSON under `data/mompox-site/`
- Attribution links: [OpenStreetMap](https://www.openstreetmap.org/copyright), [JRC Global Surface Water](https://global-surface-water.appspot.com), [GBIF](https://www.gbif.org)

## Brand assets

| File | Source |
|------|--------|
| `decks/fluvia-mompox-2026-12/assets/cth-logo.png` | CleantechHUB logo copy from existing deck assets (`decks/observatorio-tierra-dataton/assets/`) for this pilot |

## Software

| Component | Licence |
|-----------|---------|
| [Blender 4.3.2](https://www.blender.org/download/) | GPL-3.0-or-later (official Linux x64 tarball, VM-local) |
| `ffmpeg` | LGPL/GPL (system package) |