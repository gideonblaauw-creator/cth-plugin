---
name: blender-headless-video
description: >
  Scripted headless Blender (blender -b) on CPU-only Linux VPS for CTH explainers,
  digital-twin flyovers, and product hero loops. bpy recipes from modelling through
  ffmpeg MP4 delivery with CTH palette guardrails. Use when: explainer 3D motion,
  OSM twin render, turntable MP4, VPS blender batch, CPU Eevee/Cycles render script.
  Do not use when: HeyGen presenter video, ComfyUI stills (oss-stills), or GPU-only setups.
license: MIT
metadata:
  version: "0.1.0-draft"
  category: infrastructure
  workbench: video
  pilot_ref: cursor/blender-mompox-pilot
---

# Blender Headless Video (CTH)

Playbook for the **Video workbench**: build `.blend` assets in Desktop Blender when needed, then render on the **OVH CPU VPS** with `blender -b` and Python (`bpy`). Techniques below map [Blender Guru — Donut (Blender 5.0)](https://youtu.be/z-Xl9tGqH14) to **scripted bpy**, not GUI clicks.

**Worked example (read-only):** branch `cursor/blender-mompox-pilot`, tree `tools/blender-twin/` — OSM Mompox digital twin, rising water plane, orbit camera, CTH title cards. Reuse its CLI argument pattern, logging, and encode step; do not fork that pilot into this skill repo.

---

## 1. When to use

| Intent | Typical output |
|---|---|
| CTH explainer / motion piece | 30–90 s MP4, 16:9 or 9:16, optional narration mux |
| Digital-twin flyover (OSM/GIS import) | Camera path + water/zone animation (see pilot) |
| Product / hero shot | Turntable or dolly, Principled materials, EEVEE first |
| Batch stills for deck | PNG sequence → contact sheet or ffmpeg tile |

**Do not use when:** presenter-led video (HeyGen — harness §5), branded diffusion stills (`oss-stills`), or jobs that require GPU Cycles at production samples.

---

## 2. Headless run pattern

### Command shape

```bash
blender -b /path/scene.blend -P /path/script.py -- --frames 1-120 --outdir /tmp/renders
```

| Flag | Role |
|---|---|
| `-b` | Background (no UI); required on VPS |
| `-P script.py` | Run Python after file load |
| `--` | Everything after is **your** `sys.argv` (parse after `"--"`) |
| `--factory-startup` | Empty file smoke tests (no `.blend`) |

### Factory startup smoke

```bash
blender -b --factory-startup -P skills/blender-headless-video/scripts/render_template.py -- \
  --output /tmp/cth_smoke_####.png
```

### Script conventions (match `tools/blender-twin/`)

1. `import logging` → **stderr**; keep Blender render progress on stdout.
2. Parse CLI only after `--`; never assume `sys.argv[0]` is yours.
3. **Fail closed:** `sys.exit(1)` on missing assets, bad args, or failed `bpy.ops`.
4. Wrap `bpy.ops.*` in `try/except` and log `bpy.context.window_manager` errors when present.
5. Set `scene.render.filepath` before `bpy.ops.render.render(write_still=True)`.
6. For animations: `scene.frame_start` / `frame_end`, loop `scene.frame_set(f)`, render each frame.

### Version-safe EEVEE engine id

```python
import bpy
scene = bpy.context.scene
if bpy.app.version >= (5, 0, 0):
    scene.render.engine = "BLENDER_EEVEE"
elif bpy.app.version >= (4, 2, 0):
    scene.render.engine = "BLENDER_EEVEE_NEXT"
else:
    scene.render.engine = "BLENDER_EEVEE"
```

---

## 3. Technique table (donut tutorial → bpy)

Distilled from the tutorial transcript: same **techniques**, expressed as minimal headless snippets.

| Tutorial topic | bpy approach | Minimal snippet |
|---|---|---|
| Primitive base (torus/disk) | Add mesh, scale | `bpy.ops.mesh.primitive_torus_add(major_radius=1, minor_radius=0.35)` |
| Edit-less thickness (icing) | **Solidify** modifier | `m = obj.modifiers.new("Solidify", "SOLIDIFY"); m.thickness = 0.08` |
| Smooth organic form | **Subdivision** | `m = obj.modifiers.new("Subsurf", "SUBSURF"); m.levels = 2` |
| Conform to target (optional) | **Shrinkwrap** | `m = obj.modifiers.new("Shrinkwrap", "SHRINKWRAP"); m.target = target; m.wrap_method = 'NEAREST_SURFACEPOINT'` |
| Sculpt alternative | Multires + displace | `m = obj.modifiers.new("Multires", "MULTIRES"); bpy.ops.object.modifier_subdivide(modifier=m.name)` — prefer modifiers in headless batches |
| Bevel edge | **Bevel** modifier | `m = obj.modifiers.new("Bevel", "BEVEL"); m.width = 0.02; m.segments = 2` |
| UV / texture | Smart UV + image | `bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.uv.smart_project();` then `tex = bpy.data.images.new("Tex", 1024, 1024)` |
| Principled shading | Material nodes | See §3.1 |
| Sprinkles / scatter | Geo Nodes on mesh | See §3.2 |
| Lighting | Sun + area fill | See §5 (three-point rig) |
| Camera + DOF | Camera data | `cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 5.0; cam.data.dof.aperture_fstop = 2.8` |

### 3.1 Principled BSDF (icing / dough)

```python
mat = bpy.data.materials.new("Icing")
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = (0.698, 0.933, 0.518, 1.0)  # #9DC384 accent
bsdf.inputs["Roughness"].default_value = 0.35
bsdf.inputs["Specular IOR Level"].default_value = 0.5  # Blender 4.0+
obj.data.materials.append(mat)
```

### 3.2 Geometry Nodes — scatter (sprinkles)

Tutorial path: **Distribute Points on Faces** → **Instance on Points** (collection of sprinkle meshes).

```python
ng = bpy.data.node_groups.new("Scatter", "GeometryNodeTree")
# ... build in Desktop once, then in headless: assign modifier
mod = obj.modifiers.new("Scatter", "NODES")
mod.node_group = bpy.data.node_groups["Scatter"]
```

Prefer authoring the node group in Desktop, saving `.blend`, then driving density/seed via custom properties in `-P` scripts (pilot pattern).

---

## 4. CPU render settings

**Default policy:** **EEVEE first** on VPS (no GPU). Move to **Cycles CPU** only for final hero frames needing GI caustics or heavy glass.

### EEVEE (Blender 5.x)

```python
scene.render.engine = "BLENDER_EEVEE"  # 4.2–4.4: BLENDER_EEVEE_NEXT
scene.render.resolution_x, scene.render.resolution_y = 1920, 1080
scene.render.resolution_percentage = 100
scene.eevee.taa_render_samples = 64  # 32–128; raise for final
scene.eevee.use_motion_blur = False  # cheaper CPU path
scene.render.fps = 30
```

### Cycles CPU (when worth it)

Use for translucent SS/material-heavy shots; tutorial notes Cycles is slower but more realistic for some looks.

```python
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 128  # 64 preview / 256+ hero
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGENOISE"
scene.render.threads_mode = "AUTO"
```

### Rough timing (1080p, single frame, **estimates** — measure on VPS)

| Engine | Settings | Typical wall time (est.) |
|---|---|---|
| EEVEE | 64 TAA samples, simple scene | **15–45 s** |
| EEVEE | complex geo + DOF | **45–120 s** |
| Cycles CPU | 128 samples + OIDN | **3–15 min** |
| Cycles CPU | 512 samples, GI glass | **15–60+ min** |

Mark any number not measured on `vps-4e96ec79` as **estimate** in tickets.

---

## 5. Recipes

### 5.1 Camera orbit (turntable)

```python
import math
cam = bpy.data.objects["Camera"]
empty = bpy.data.objects.new("Turntable", None)
bpy.context.scene.collection.objects.link(empty)
cam.parent = empty
for f in range(scene.frame_start, scene.frame_end + 1):
    empty.rotation_euler.z = math.radians(360 * (f - scene.frame_start) / frame_count)
    empty.keyframe_insert("rotation_euler", frame=f)
```

### 5.2 Dolly along path

Parent camera to curve with **Follow Path** constraint (`constraint.target = curve_obj`; animate `offset_factor` 0→1).

### 5.3 Keyframes + easing

```python
for fc in obj.animation_data.action.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = "BEZIER"
        kp.easing = "EASE_IN_OUT"
```

### 5.4 Three-point light rig

```python
def add_light(name, typ, loc, energy, color=(1,1,1)):
    bpy.ops.object.light_add(type=typ, location=loc)
    L = bpy.context.active_object
    L.name = name
    L.data.energy = energy
    L.data.color = color
    return L
add_light("Key", "SUN", (5, -4, 6), 3.0)
add_light("Fill", "AREA", (-3, -2, 3), 120.0)
add_light("Rim", "SPOT", (0, 4, 5), 800.0)
```

### 5.5 World HDRI / sky

```python
world = bpy.context.scene.world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load("/path/studio.hdr")
world.node_tree.links.new(env.outputs["Color"], bg.inputs["Color"])
```

Use CTH palette grading in compositor or post-ffmpeg — avoid magenta/sunsets outside brand set.

### 5.6 Animated water level (pilot)

Align with `tools/blender-twin/`: separate **Water** mesh or plane; animate `location.z` or Geometry Nodes **Set Position** on Z.

```python
water = bpy.data.objects["Water"]
water.location.z = -0.5
water.keyframe_insert("location", frame=1)
water.location.z = 1.2
water.keyframe_insert("location", frame=scene.frame_end)
```

Combine with OSM terrain import + CTH title card mesh/text (palette §7).

---

## 6. Output — PNG sequence → MP4

### Render sequence

```python
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = "/tmp/out/frame_####"
bpy.ops.render.render(animation=True)
```

### ffmpeg encode (H.264, web-safe)

16:9:

```bash
ffmpeg -y -framerate 30 -i /tmp/out/frame_%04d.png \
  -c:v libx264 -pix_fmt yuv420p -crf 20 -movflags +faststart \
  /tmp/out/explainer_16x9.mp4
```

9:16 (set `resolution_y` × `resolution_x` in Blender first):

```bash
ffmpeg -y -framerate 30 -i /tmp/out/frame_%04d.png \
  -vf "scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2" \
  -c:v libx264 -pix_fmt yuv420p -crf 20 /tmp/out/explainer_9x16.mp4
```

### Optional narration mux

```bash
ffmpeg -y -i /tmp/out/explainer_16x9.mp4 -i /tmp/narration.wav \
  -c:v copy -c:a aac -b:a 192k -shortest /tmp/out/explainer_av.mp4
```

Ensure audio stream starts at **0** (`ffprobe -show_entries format=start_time`).

---

## 7. CTH brand guardrails

| Token | Hex | Use |
|---|---|---|
| Primary deep | `#0C498A` | Water, titles, key 3D |
| Sky | `#B2EEFA` | Backgrounds, mist |
| Light green | `#9DC384` | Terrain accents |
| Mid green | `#669348` | Secondary surfaces |
| Accent blue | `#69B5FA` | Highlights, links |

**Forbidden in-frame:** purple, magenta, red fills; stock people photos; off-palette LUTs.

**Typography (title cards in Blender or post):** Open Sans, PT Sans, Hind Bold — match `cleantechhub-brand`.

Shader defaults should use the table hex → `default_value` RGBA (0–1). Public-facing renders: **Awaiting Gideon's approval**.

---

## 8. QC checklist

| Check | Command / action | Pass criterion |
|---|---|---|
| Freeze / duplicate frames | `ffmpeg -i out.mp4 -vf freezedetect=n=0.003:n=-60dB -f null - 2>&1 \| grep freeze` | No unexpected long freezes |
| Stills grid | `ffmpeg -i out.mp4 -vf "select='not(mod(n\,30))',scale=320:-1,tile=4x4" -frames:v 1 qc_grid.jpg` | Visual scan for pops, black frames |
| A/V sync start | `ffprobe -v error -show_entries stream=start_time -of csv=p=0 out.mp4` | Video ≈ 0; if muxed, audio ≈ 0 |
| Duration vs script | `ffprobe -show_entries format=duration` | Matches storyboard ±0.5 s |
| Palette | Sample corners/highlights in qc_grid | No forbidden hues |

Log QC commands in the Hands PR body (`software-factory` before/after when behavior/UI).

---

## Related skills

| Skill | When instead |
|---|---|
| `oss-stills` | Single-frame diffusion stills, not 3D |
| `cleantechhub-brand` | Copy, logos, non-3D layouts |
| `wire-brief` | Explainer script before modelling |
| `html-to-pdf` | Static deck export, not MP4 |

## References

- Transcript source: `z-Xl9tGqH14` (Blender 5.0 donut tutorial) — modelling → EEVEE vs Cycles comparison at close.
- Smoke script: `skills/blender-headless-video/scripts/render_template.py`
- Pilot: `cursor/blender-mompox-pilot` → `tools/blender-twin/`