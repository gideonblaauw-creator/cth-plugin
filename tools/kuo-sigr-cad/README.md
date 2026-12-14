# KUO SIGR — parametric CAD (Phase 1)

Rebuild **KUO** smart waste bin geometry for Datalab illustrative simulation. **Internal only** until KUO grants written permission. No video render in this folder (Phase 2: Blender on VPS queue).

## Sim video protocol (skill `sim-video-protocol` [PENDIENTE on `main`])

- **CPU only** for capture/render paths.
- On-screen label on every clip: **Simulación ilustrativa / Illustrative simulation**.
- Final pixels via **VPS render queue**, not local GPU.
- Post: reuse **money-shot-2026-12-01** encode + contact-sheet QA (`tools/twin-render/lib/ffmpeg.mjs`, `tools/datalab-engine-scene/lib/contact-sheet.mjs` patterns).
- Typography where controlled: self-hosted **Open Sans** (`tools/reveal/theme/fonts/`).

## Quick start

```bash
cd tools/kuo-sigr-cad
pip install -r requirements.txt
python3 build_kuo_sigr.py
```

Outputs land in `exports/` and orthographic review sheets in `docs/datalab/kuo-sigr-rebuild/cad-review/`.

## Parameters

Edit the `Params` dataclass in `build_kuo_sigr.py`. Snapshot written to `exports/params.snapshot.json` on each build.

**Height (sourced):** `overall_height_mm = 900` from `09_Presentacion_KUO_Pitch_Dataton.pdf` — *Simulación del modelo 3D armado · ~90 cm de alto*.

### Dimensional assumptions (**[PENDIENTE confirmar con KUO]** except height)

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| `overall_height_mm` | 900 mm | Pitch sim slide (cited above) |
| `base_w` × `base_d` | 520 × 520 mm | Proportion to ~90 cm height |
| `base_h` + `frame_rise` + `dome_r` | 360 + 270 + 270 mm | Sums to 900 mm |
| `top_opening_d` | 100 mm | Hand deposit opening |
| `iris_outer_d` | 185 mm | Scan platform |
| `iris_blade_count` | 6 | Camera-shutter metaphor |

`build_kuo_sigr.py` runs **assembly sanity checks** (writes `exports/assembly_sanity.json`) and exits non-zero on failure.

## Named parts (animation-ready)

| Part | Role |
|------|------|
| `base_shell` | Frosted cuboid outer |
| `dividers` | Four-quadrant cross walls |
| `floor_label_usable` / `_potential` / `_non_usable` / `_quadrant_4` | Coloured floor pads |
| `struts_frame` | Struts, ring, brackets |
| `dome` | Hemispherical shell |
| `camera_pcb` | Mount + PCB solid |
| `cable` | Harness down strut |
| `iris_blade_01`…`06`, `iris_ring` | Shutter (`iris_open` 0–1) |
| `funnel`, `chute` | Rotor group — rotate Z at pivot (`rotor_angle_deg`) |
| `pet_bottle` | Demo item |

Phase 2 parenting: `docs/datalab/kuo-sigr-rebuild/phase-2-blender-handoff.md`.

## Exports

| Format | Path |
|--------|------|
| Assembly STEP | `exports/step/kuo_sigr_assembly.step` |
| Part STEP | `exports/step/parts/<name>.step` |
| Part STL | `exports/stl/parts/<name>.stl` |
| Assembly GLB | `exports/glb/kuo_sigr_assembly.glb` |
| Review SVG/PNG | `docs/datalab/kuo-sigr-rebuild/cad-review/` |

Licences: `licenses.md`.

## Open [PENDIENTE]

- Written permission from KUO for publication.
- Confirm real dimensions and 4th quadrant label name.
- `render-submit-project` skeleton on VPS (`ops/render-queue/...`).
- Merge `sim-video-protocol` skill to `main`.
- Hi-res CAD from KUO to replace guesses.

## Sources (read-only)

Reference media: `/cursor/stores/bot/kuo-sigr-ref/` (not committed). Workbench inventory: branch `cursor/kuo-sigr-workbench-inventory-3907`, `docs/datalab/kuo-sigr-rebuild/2026-12-14-workbench-tool-inventory.md`.