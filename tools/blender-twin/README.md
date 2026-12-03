# Blender CPU pilot — Mompox digital twin explainer

Headless **Blender 4.x** on **CPU** (no GPU) builds a short CleantechHUB-style clip: OSM building extrusions, river lines, animated **+2 m** water rise, orbiting camera, and title cards with the CTH logo.

## Prerequisites (this VM / future VPS)

- Official Blender Linux tarball (4.3+ tested), e.g. extract under `$HOME/blender/`
- Python 3.11+ (stdlib only for `fetch_data.py`)
- `ffmpeg` for H.264 encode, poster, and contact sheet

```bash
export BLENDER_BIN="$HOME/blender/blender"
```

## Run the pilot

```bash
cd tools/blender-twin
chmod +x run_pilot.sh
./run_pilot.sh
```

Outputs (default):

- `/opt/cursor/artifacts/mompox-blender.mp4`
- `/opt/cursor/artifacts/mompox-blender-poster.png`
- `/opt/cursor/artifacts/mompox-blender-contact.png`
- `/opt/cursor/artifacts/render_stats.json` — wall time and seconds/frame
- `/opt/cursor/artifacts/frames/frame_XXXX.png`

Tune duration without editing Python:

```bash
CTH_BLENDER_SECONDS=12 CTH_BLENDER_FPS=30 ./run_pilot.sh
```

## Pipeline

1. `fetch_data.py` — Overpass OSM (buildings + waterways); falls back to [Datalab GeoJSON](https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/) when Overpass is unavailable. Writes `data/*_local.geojson` (gitignored).
2. `render_mompox.py` — run via `blender -b --python …` (bpy extrusion, Eevee, 1280×720).
3. `run_pilot.sh` — fetch + render + `ffmpeg` (H.264 `yuv420p` + `faststart`).

Data citations: see [`SOURCES.md`](SOURCES.md).

## Suggested VPS nightly run (not deployed in this pilot)

On the OVH VPS alongside other services:

```bash
nice -n 19 ionice -c3 \
  env BLENDER_BIN=/opt/blender/blender \
  CTH_BLENDER_SECONDS=13 CTH_BLENDER_FPS=30 \
  /opt/claude-files/.../tools/blender-twin/run_pilot.sh \
  >> /var/log/cth-mompox-blender.log 2>&1
```

**Disk:** ~500 MB scratch for 390 PNG frames at 1280×720; delete `frames/` after encode.

**CPU:** After visual-fix pass (Standard transform, compositor logo via ffmpeg, 3 EEVEE samples): **~5.8 s/frame**, **~38 min wall** for 390 frames @ 1280×720. QC: `freezedetect=n=0.003:d=1.5`, labelled contact sheet via `make_contact_sheet.py` (`skills/blender-headless-video` §9).

**GPU:** Intentionally skipped; use `blender -b` only (EEVEE CPU; Cycles CPU fallback can be set in `render_mompox.py` if Eevee headless fails).