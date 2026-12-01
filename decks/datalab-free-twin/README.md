# Datalab free twin wedge (territory template)

Reusable **browser territory twins** for CTH Datalab public pilots: one `territory.json` per territory, shared capture layer (pilot request + gated report), open-data map stack (OSM, Terrarium, JRC, VIDA buildings, optional IDEAM river panel).

Live reference: [Mompox pilot](https://datalab.cleantechhub.net/pilot/mompox/). This tree is the **template source** for future territories (draft PR only — no VPS deploy from this ticket).

## Layout

| Path | Role |
|------|------|
| `schema/territory.schema.json` | Config contract |
| `shared/js/capture-layer.js` | Pilot form, report gate, honeypot, rate limit, Ley 1581 consent |
| `shared/js/territory-config.js` | Load `territory.json` |
| `territories/mompox/` | First config (extracted from production Mompox Living Lab) |
| `territories/bolivar/` | Second config (department bbox — proves reuse) |
| `tools/proxy-server.mjs` | Local static + `/api/territory-lead` sink (no email sent) |

## Run locally (< 2 minutes)

```bash
cd decks/datalab-free-twin
node tools/proxy-server.mjs
```

- Bolívar: http://127.0.0.1:8877/territories/bolivar/
- Mompox: http://127.0.0.1:8877/territories/mompox/ (2D map + capture; 3D `gemelo-3d/` needs `data/mompox-site/` from production — see STUBS.md)

## Add a new territory in under 15 minutes

1. **Copy folder**  
   `cp -r territories/bolivar territories/mi-territorio`

2. **Edit `territory.json`**  
   - `id`, `name`, `subtitle`, `daneCode`  
   - `centre` `{ lat, lng }`  
   - `bbox` `[south, west, north, east]`  
   - `map.zoom` / `historicZoom` / optional `dataBaseUrl`  
   - `layers.*` toggles (open data only)  
   - `scenarios.floodLevelsM`  
   - `capture.sourceTwinUrl` (public URL when live)  
   - `capture.reportPdfUrl` (relative path under territory folder)

3. **Optional GeoJSON**  
   Drop `data/municipio.geojson` (or similar) and set `layers.municipioGeojson`.

4. **Skin (optional)**  
   Adjust `css/*.css` or hero copy in `index.html` — keep capture bar (loaded by `capture-layer.js`).

5. **Preview**  
   `node tools/proxy-server.mjs` → open `/territories/mi-territorio/`

6. **Lead path**  
   Until n8n is wired, leads log to `review/lead-sink-log.jsonl`. Production uses Infisical key name `N8N_WEBHOOK_TERRITORY_TWIN_LEAD` (see `STUBS.md`).

## Production sync note

Mompox 2D/3D assets on the VPS are ahead of this wedge; `territories/mompox/` tracks the **config + capture** extraction. Full parity: point `map.dataBaseUrl` at the deployed pilot or rsync `data/` from `/opt/sites/datalab` after Gideon GO.

## Brand

CleantechHUB Datalab colours: `#2D6A4F`, `#0C498A`, `#95D5B2`. Capitals: **CleantechHUB**, **Datalab**.