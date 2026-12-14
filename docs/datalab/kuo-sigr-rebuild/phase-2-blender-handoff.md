# Phase 2 — Blender animation handoff (KUO SIGR)

**Simulación ilustrativa / Illustrative simulation** — CPU EEVEE on VPS render queue only. No GPU path. Caption strip and contact-sheet QA follow the money-shot-2026-12-01 / `tools/twin-render` encode discipline. Typeface: self-hosted **Open Sans** (`tools/reveal/theme/fonts/`).

## Import route

| Priority | Path | Notes |
|----------|------|-------|
| A (recommended) | `tools/kuo-sigr-cad/exports/glb/kuo_sigr_assembly.glb` | Named nodes per part; vertex colours approximate materials |
| B | Per-part STL under `exports/stl/parts/*.stl` | Full control in Blender; assemble empty hierarchy manually |
| C | STEP `exports/step/kuo_sigr_assembly.step` | Use if OCCT import preserves names; re-export GLB from Blender |

**bpy conventions:** match `skills/blender-headless-video/SKILL.md` and `skills/blender-headless-video/scripts/render_template.py` (CLI after `--`, stderr logging, EEVEE engine id by Blender version, `srgb_to_linear` for Principled BSDF).

## Scene hierarchy (empties)

```
SIGR_ROOT (0,0,0)  Z-up, units = mm, scale 0.001 for Blender metres optional
├── base_shell
├── dividers
├── floor_label_*  (×4)
├── struts_frame
├── dome
├── camera_pcb
├── cable
├── iris_assembly
│   ├── iris_ring
│   └── iris_blade_01 … 06  (each origin at Z axis; rotate for open)
├── ROTOR (empty, pivot Z = params.rotor_pivot_z ≈ base_top + 0.55×frame_rise)
│   ├── funnel
│   └── chute
└── pet_bottle
```

**Pivot:** `ROTOR` rotates only on Z at `_z_rotor_pivot()` (see `params.snapshot.json`). Chute built along +local +X; parent empty applies `rotor_angle_deg`.

### Rotor angles per quadrant (pitch: **Potential · 90°**)

Overall height **~900 mm** per `09_Presentacion_KUO_Pitch_Dataton.pdf` — *Simulación del modelo 3D armado · ~90 cm de alto*.

| Floor part | Compartment (ref) | `rotor_angle_deg` |
|------------|-------------------|-------------------|
| `floor_label_usable` | USABLE (front-left) | **270°** |
| `floor_label_potential` | Potential (front-right) | **90°** |
| `floor_label_non_usable` | NON-USABLE (back-right) | **180°** |
| `floor_label_quadrant_4` | [PENDIENTE] name | **0°** |

Iris blades animate `iris_open` 0→1.

## Timeline (seamless loop, ~23 s @ 30 fps, 900→1080 square master)

| Frames (30 fps) | Beat | Action |
|-----------------|------|--------|
| 0–45 | Hold | Wide isometric; optional static assemble already complete |
| 45–90 | Insert | Bottle translate from above dome opening → rest on iris (closed) |
| 90–120 | Scan | Hold; subtle camera PCB LED blink optional |
| 120–180 | Route | `ROTOR` ease to target quadrant (first loop: **Potential**, 90°) |
| 180–210 | Open | Iris blades `iris_open` 0→1 |
| 210–270 | Drop | Bottle rigid-body or keyframed Z down funnel → chute → quadrant; ease-in gravity + small settle bounce |
| 270–330 | Return | Iris close; `ROTOR` ease back to 0°; bottle hidden/reset |
| 330–690 | Repeat | Same sequence for USABLE **270°**, NON-USABLE **180°**, quadrant_4 **0°** [PENDIENTE name] |
| 690–720 | Loop | Camera返回起点; no closing slate |

Loop must end on frame 0 pose for seamless cycle. **Label every deliverable** with on-screen chip: `Simulación ilustrativa / Illustrative simulation`.

## Render queue command shape

**[PENDIENTE]** — `ops/render-queue/templates/project-render-skeleton/` was not found on `main` at inventory time (see `2026-12-14-workbench-tool-inventory.md`). When the skeleton lands on VPS:

```bash
render-submit-project tools/kuo-sigr-cad/blender-project \
  --lane overnight \
  --name kuo-sigr-v1
```

Project dir should contain:

- `render.sh` (calls `blender -b kuo_sigr.blend -P scripts/animate_sigr.py -- --frames 1-720 --outdir outputs/`)
- `outputs.manifest` (frame glob + ffmpeg encode to H.264 square 1080×1080)
- Contact-sheet step mirroring money-shot-2026-12-01 QA

Until then, manual smoke:

```bash
blender -b --factory-startup -P skills/blender-headless-video/scripts/render_template.py -- \
  --output /tmp/kuo_sigr_smoke_####.png
```

## Materials (phase 2)

Replace vertex colours with Principled BSDF: frosted glass base/dome (transmission), matte orange chute, quadrant floor colours as in ref. Datalab accents `#0C498A` `#B2EEFA` `#9DC384` `#669348` `#69B5FA` for caption bar only unless co-branding approved.