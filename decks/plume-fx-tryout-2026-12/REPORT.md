# Plume FX tryout — REPORT

## Library

**WebGL-Fluid-Simulation** (MIT, vendored under `assets/vendor/webgl-fluid-simulation/`).

Rationale: Dye-field fluid reads as a rising, drifting plume over a static aerial still without mouse interaction. `three.quarks` was not needed; the fluid sim met the illustrative plume brief after CTH palette tuning, capped resolution (sim 64 / dye 256), and reveal.js start/stop lifecycle.

## Behaviour

- Auto-emitter at a fixed source texcoord with light wind drift; no pointer splats.
- `CthPlumeFluid.start()` / `stop()` tied to reveal `slidechanged` on `[data-plume-sandbox="1"]`.
- `prefers-reduced-motion`, `?print-pdf`, and `decktape=1` show committed `assets/plume-print-still.png`.

## Proof (local)

- `review/slide-02-es-mid.png`, `review/slide-02-en-mid.png`, `review/slide-02-print-pdf.png`
- `review/plume-fx-slide2-es-1280x720.mp4`
- `plume-fx-tryout-2026-12.pdf` / `-en.pdf` (2 slides each)

## Gating

Draft tryout only — `deck-meta.json` `gated: true`. No deploy; merge on Gideon GO only.