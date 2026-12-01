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
| Lighting | Sun + area fill | See §6.4 (three-point rig) |
| Camera + DOF | Camera data | `cam.data.dof.use_dof = True; cam.data.dof.focus_distance = 5.0; cam.data.dof.aperture_fstop = 2.8` |

### 3.1 Principled BSDF — scene-linear colours

Blender **material** `Base Color` inputs are **scene-linear** RGB. Convert brand sRGB hex with IEC 61966-2-1 before assigning Principled BSDF defaults (do not paste 0–1 sRGB channel values directly).

```python
def srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4

def hex_to_rgba_linear(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    sr = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return (*[srgb_to_linear(c) for c in sr], 1.0)

CTH_LINEAR = {
    "#0C498A": hex_to_rgba_linear("#0C498A"),  # (0.0037, 0.0666, 0.2542, 1.0)
    "#B2EEFA": hex_to_rgba_linear("#B2EEFA"),  # (0.4452, 0.8550, 0.9560, 1.0)
    "#9DC384": hex_to_rgba_linear("#9DC384"),  # (0.3372, 0.5457, 0.2307, 1.0)
    "#669348": hex_to_rgba_linear("#669348"),  # (0.1329, 0.2918, 0.0648, 1.0)
    "#69B5FA": hex_to_rgba_linear("#69B5FA"),  # (0.1413, 0.4621, 0.9560, 1.0)
}
```

Icing / dough example:

```python
mat = bpy.data.materials.new("Icing")
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes["Principled BSDF"]
bsdf.inputs["Base Color"].default_value = CTH_LINEAR["#9DC384"]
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

### Measured reference (720p animation, CPU)

From the **Mompox pilot** (draft PR #202, branch `cursor/blender-mompox-pilot`, commit `9c585da`, `tools/blender-twin/`): Blender **4.3.2** headless, **Eevee Next**, CPU only — **390** frames at **1280×720 / 30 fps** (13 s clip) → **4285 s** wall (**~11.0 s/frame**); **666** buildings in one merged mesh; **~500 MB** temp PNGs; final H.264 **3.2 MB**.

| Scope | Wall time | Notes |
|---|---|---|
| 720p EEVEE, full pilot scene | ~11.0 s/frame | **Measured** (Mompox) |
| 1080p EEVEE, same scene | **~24.8 s/frame** *(extrapolation)* | ~2.25× pixels vs 720p; **not measured** |
| 13 s @ 1080p extrapolation | **~48 min** *(extrapolation)* | 390 × 24.8 s |

Cycles CPU hero frames: budget separately; no Mompox Cycles numbers yet.

---

## 5. Measured CPU timings and pilot lessons

**Source:** Mompox digital twin pilot — draft PR #202, branch `cursor/blender-mompox-pilot`, SHA `9c585da`, tree `tools/blender-twin/` (`fetch_data.py` Overpass + Datalab GeoJSON fallback, `render_mompox.py`, `run_pilot.sh`). Read that branch for CLI conventions; do not copy the pilot tree into this skill repo.

**Visual review failed** the first pilot cut. Rules below are mandatory before another multi-hour CPU batch.

### Lesson 1 — Logo alpha (black box)

PNG logos lose alpha if treated as straight RGB in the sequencer. **Rule:** alpha-over in compositor or premultiplied alpha in VSE; or overlay in ffmpeg.

Compositor (scene setup):

```python
scene.use_nodes = True
tree = scene.node_tree
rl = tree.nodes["Render Layers"]
ov = tree.nodes.new("CompositorNodeAlphaOver")
logo = tree.nodes.new("CompositorNodeImage")
logo.image = bpy.data.images.load("/path/cth-logo.png")
logo.image.colorspace_settings.name = "sRGB"
tree.links.new(rl.outputs["Image"], ov.inputs[2])
tree.links.new(logo.outputs["Image"], ov.inputs[1])
tree.links.new(ov.outputs["Image"], tree.nodes["Composite"].inputs["Image"])
```

ffmpeg overlay (post):

```bash
ffmpeg -i base.mp4 -i cth-logo.png -filter_complex \
  "[1:v]format=rgba[logo];[0:v][logo]overlay=W-w-40:40:format=auto" -c:v libx264 -crf 20 out.mp4
```

### Lesson 2 — Establishing camera (context)

Pilot camera was too low and tight — no river/town context. **Rule:** first keyframe is a **high oblique establishing shot**; derive distance from scene bounds before dolly/orbit.

```python
import bpy
from mathutils import Vector

def scene_bbox():
    coords = []
    for ob in bpy.context.scene.objects:
        if ob.type == "MESH":
            for v in ob.bound_box:
                coords.append(ob.matrix_world @ Vector(v))
    mins = Vector((min(c[i] for c in coords) for i in range(3)))
    maxs = Vector((max(c[i] for c in coords) for i in range(3)))
    return mins, maxs, (maxs - mins).length / 2.0

mins, maxs, radius = scene_bbox()
center = (mins + maxs) / 2
cam = bpy.context.scene.camera
# High oblique: lift ~1.2× radius, back ~2.0× radius, look at center
cam.location = center + Vector((radius * 0.6, -radius * 2.0, radius * 1.2))
cam.rotation_euler = (center - cam.location).to_track_quat("-Z", "Y").to_euler()
```

### Lesson 3 — Contrast, water vs ground

Output looked washed out; water did not read against terrain. **Rule:** AgX (or Filmic on older builds) + contrast look; **water** Principled darker/bluish with lower roughness than ground; **always** `hex_to_rgba_linear` for palette materials.

```python
view = bpy.context.scene.view_settings
view.view_transform = "AgX"  # or "Filmic" if AgX unavailable
view.look = "AgX Base Contrast"  # or "Medium High Contrast" on Filmic

def water_material():
    mat = bpy.data.materials.new("Water")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = hex_to_rgba_linear("#0C498A")
    bsdf.inputs["Roughness"].default_value = 0.08
    bsdf.inputs["IOR"].default_value = 1.33
    return mat

def ground_material():
    mat = bpy.data.materials.new("Ground")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = hex_to_rgba_linear("#9DC384")
    bsdf.inputs["Roughness"].default_value = 0.85
    return mat
```

### Lesson 4 — Title text size

Titles were unreadable; 9:16 crop made them worse. **Rule:** title geometry/text **≥ 6%** of frame height; captions **≥ 3.5%**; verify in a 9:16 center crop before full render.

```python
frame_h = bpy.context.scene.render.resolution_y
title_px = max(int(frame_h * 0.06), 48)
caption_px = max(int(frame_h * 0.035), 28)
# Text object or mesh card: set size / scale so cap height ≈ title_px in camera view
```

### Pre-render checklist (before multi-hour CPU)

1. **One-frame still** at final resolution: logo alpha, establishing framing, AgX/Filmic contrast, water vs ground, title/caption size (include 9:16 safe crop).
2. **Low-res preview:** e.g. **640×360**, render **every 5th frame**, ffmpeg to a short MP4; QC freezes and motion in §9.
3. Only then commit the full 720p/1080p frame range (expect **~11 s/frame** at 720p measured; **~24.8 s/frame** at 1080p extrapolated).

---

## 6. Recipes

### 6.1 Camera orbit (turntable)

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

### 6.2 Dolly along path

Parent camera to curve with **Follow Path** constraint (`constraint.target = curve_obj`; animate `offset_factor` 0→1).

### 6.3 Keyframes + easing

```python
for fc in obj.animation_data.action.fcurves:
    for kp in fc.keyframe_points:
        kp.interpolation = "BEZIER"
        kp.easing = "EASE_IN_OUT"
```

### 6.4 Three-point light rig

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

### 6.5 World HDRI / sky

```python
world = bpy.context.scene.world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
env.image = bpy.data.images.load("/path/studio.hdr")
world.node_tree.links.new(env.outputs["Color"], bg.inputs["Color"])
```

Use CTH palette grading in compositor or post-ffmpeg — avoid magenta/sunsets outside brand set.

### 6.6 Animated water level (pilot)

Align with `tools/blender-twin/`: separate **Water** mesh or plane; animate `location.z` or Geometry Nodes **Set Position** on Z.

```python
water = bpy.data.objects["Water"]
water.location.z = -0.5
water.keyframe_insert("location", frame=1)
water.location.z = 1.2
water.keyframe_insert("location", frame=scene.frame_end)
```

Combine with OSM terrain import + CTH title card mesh/text (palette §8).

---

## 7. Output — PNG sequence → MP4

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

## 8. CTH brand guardrails

| Token | Hex | Use |
|---|---|---|
| Primary deep | `#0C498A` | Water, titles, key 3D |
| Sky | `#B2EEFA` | Backgrounds, mist |
| Light green | `#9DC384` | Terrain accents |
| Mid green | `#669348` | Secondary surfaces |
| Accent blue | `#69B5FA` | Highlights, links |

**Forbidden in-frame:** purple, magenta, red fills; stock people photos; off-palette LUTs.

**Typography (title cards in Blender or post):** Open Sans, PT Sans, Hind Bold — match `cleantechhub-brand`.

Shader defaults: convert table hex with `hex_to_rgba_linear` (§3.1) — never raw sRGB 0–1 in `Base Color`. Public-facing renders: **Awaiting Gideon's approval**.

---

## 9. QC checklist

| Check | Command / action | Pass criterion |
|---|---|---|
| Freeze / duplicate frames | `ffmpeg -i out.mp4 -vf freezedetect=n=0.003:d=1.5 -f null - 2>&1 \| grep freeze` | No unexpected long freezes |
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