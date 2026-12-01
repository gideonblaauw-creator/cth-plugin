# twin-render

Offline, deterministic frame capture for CleantechHUB Datalab digital twins. Replaces real-time screen recording (slow under SwiftShader) with Playwright PNG frames + ffmpeg stitch at the target fps.

## Requirements

- Node 18+
- `ffmpeg` on PATH
- Playwright Chromium (installed via `npm install` in this folder)

Headless Chromium uses SwiftShader ANGLE flags so map tiles render without a GPU:

```text
--use-angle=swiftshader --use-gl=swiftshader --enable-unsafe-swiftshader
```

## Usage

```bash
cd tools/twin-render
npm install
node render.mjs shots/bolivar-gemelo-aire.json --out /tmp/bolivar-out
node render.mjs shots/mompox-gemelo-3d.json --out /tmp/mompox-out
```

Outputs per shot (under `--out` or `output_dir` in the JSON):

| File | Description |
|------|-------------|
| `gemelo-walkthrough.mp4` | H.264 yuv420p, CRF 24, `+faststart` |
| `gemelo-walkthrough.webm` | VP9 |
| `gemelo-walkthrough-poster.jpg` | Mid-clip still |
| `gemelo-walkthrough-contact.png` | 6-frame contact sheet |

Pass `--keep-frames` to retain the `frames/` directory.

## Shot file schema

| Field | Purpose |
|-------|---------|
| `url` | Twin URL |
| `viewport` | Default `1280×800` |
| `fps` | Default `30` |
| `duration_s` | Clip length; loop end matches start when tracks return to `t=0` values |
| `setup` | `wait`, `click`, `js`, `waitForSelector` steps before capture |
| `capture_map.hook_maplibre` | Hooks `maplibregl.Map` into `window.__cthTwinMap` (SPA twins) |
| `map` | Expression for MapLibre idle wait |
| `tracks` | Keyframed `map`, `selector`, or `eval` tracks (`t` 0–1, linear or eased) |
| `frame_apply.js` | Optional per-frame driver when tracks are coupled (orbit + flood/plume) |

For each frame the renderer applies tracks / `frame_apply`, waits for `map.loaded() && !map.isMoving()` (idle event + double `requestAnimationFrame`, with timeout), then screenshots PNG.

## Example shots

- `shots/bolivar-gemelo-aire.json` — Baviera air twin: 360° orbit, plume on, hour 7→18→7, wind paired for drift across the motorway.
- `shots/mompox-gemelo-3d.json` — Mompox flood twin: `flyMagdalena`, 360° orbit, flood 0→+2 m→0 via `__mompoxMapCtl` and `#flood-slider`.

Copy and edit these for any Datalab twin that exposes map globals or DOM sliders.