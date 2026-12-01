#!/usr/bin/env python3
"""Headless Blender: Mompox twin explainer clip (CPU Eevee pilot)."""
from __future__ import annotations

import json
import math
import os
import sys
import time
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector


ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
REPO = ROOT.parent.parent


def parse_args() -> dict:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    out = {
        "output_dir": os.environ.get("CTH_BLENDER_OUT", "/opt/cursor/artifacts"),
        "fps": int(os.environ.get("CTH_BLENDER_FPS", "30")),
        "seconds": float(os.environ.get("CTH_BLENDER_SECONDS", "13")),
        "width": int(os.environ.get("CTH_BLENDER_WIDTH", "1280")),
        "height": int(os.environ.get("CTH_BLENDER_HEIGHT", "720")),
        "logo": os.environ.get(
            "CTH_LOGO",
            str(REPO / "decks/fluvia-mompox-2026-12/assets/cth-logo.png"),
        ),
    }
    i = 0
    while i < len(argv):
        if argv[i] == "--output-dir" and i + 1 < len(argv):
            out["output_dir"] = argv[i + 1]
            i += 2
        elif argv[i] == "--still" and i + 1 < len(argv):
            out["still_frame"] = int(argv[i + 1])
            i += 2
        else:
            i += 1
    return out


def srgb_to_linear(c: float) -> float:
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_rgba_linear(hex_color: str, alpha: float = 1.0) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    sr = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [srgb_to_linear(c) for c in sr]
    return (lin[0], lin[1], lin[2], alpha)


CTH = {
    "navy": hex_to_rgba_linear("#0B2A4A"),
    "deep": hex_to_rgba_linear("#0C498A"),
    "sky": hex_to_rgba_linear("#B2EEFA"),
    "lime": hex_to_rgba_linear("#9DC384"),
    "green": hex_to_rgba_linear("#669348"),
    "accent": hex_to_rgba_linear("#69B5FA"),
    "white": (0.92, 0.92, 0.94, 1.0),
}


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.system.use_gpu_subdivision = False


def make_flood_water_mat() -> bpy.types.Material:
    mat = bpy.data.materials.new("FloodWater")
    mat.use_nodes = True
    mat.blend_method = "BLEND"
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    col = hex_to_rgba_linear("#69B5FA", 0.92)
    bsdf.inputs["Base Color"].default_value = col
    bsdf.inputs["Alpha"].default_value = 0.92
    bsdf.inputs["Roughness"].default_value = 0.04
    bsdf.inputs["Specular IOR Level"].default_value = 0.78
    bsdf.inputs["IOR"].default_value = 1.33
    bsdf.inputs["Emission Color"].default_value = hex_to_rgba_linear("#B2EEFA")
    bsdf.inputs["Emission Strength"].default_value = 0.12
    return mat


def make_mat(
    name: str,
    color: tuple[float, float, float, float],
    *,
    alpha: float | None = None,
    roughness: float = 0.45,
    specular: float = 0.35,
    ior: float = 1.45,
) -> bpy.types.Material:
    rgba = color
    if alpha is not None:
        rgba = (color[0], color[1], color[2], alpha)
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = rgba
    bsdf.inputs["Alpha"].default_value = rgba[3]
    bsdf.inputs["Roughness"].default_value = roughness
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = specular
    elif "Specular" in bsdf.inputs:
        bsdf.inputs["Specular"].default_value = specular
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = ior
    if rgba[3] < 1.0:
        mat.blend_method = "BLEND"
    return mat


def mesh_bbox(obj: bpy.types.Object) -> tuple[Vector, Vector, float]:
    coords = [obj.matrix_world @ Vector(v) for v in obj.bound_box]
    mins = Vector((min(c[i] for c in coords) for i in range(3)))
    maxs = Vector((max(c[i] for c in coords) for i in range(3)))
    center = (mins + maxs) / 2
    radius = (maxs - mins).length / 2.0
    return mins, maxs, max(radius, 120.0)


def add_buildings(buildings_fc: dict, mat) -> bpy.types.Object:
    mesh = bpy.data.meshes.new("BuildingsMerged")
    bm = bmesh.new()
    try:
        for feat in buildings_fc.get("features", []):
            height = float(feat.get("properties", {}).get("height_m", 6.0))
            geom = feat.get("geometry", {})
            if geom.get("type") != "Polygon":
                continue
            ring = geom["coordinates"][0]
            if len(ring) < 4:
                continue
            try:
                verts = [bm.verts.new((x, y, 0.0)) for x, y in ring[:-1]]
                bm.verts.ensure_lookup_table()
                face = bm.faces.new(verts)
            except ValueError:
                continue
            ret = bmesh.ops.extrude_face_region(bm, geom=[face])
            verts_top = [v for v in ret["geom"] if isinstance(v, bmesh.types.BMVert)]
            bmesh.ops.translate(bm, vec=(0.0, 0.0, height), verts=verts_top)
        bm.to_mesh(mesh)
        mesh.validate()
    finally:
        bm.free()
    obj = bpy.data.objects.new("Buildings", mesh)
    obj.data.materials.append(mat)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def add_terrain_flat(mat, size: float = 1800) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=size, location=(0, 0, -0.25))
    ground = bpy.context.active_object
    ground.name = "Terrain"
    ground.data.materials.append(mat)
    return ground


def add_river_surface(mat) -> bpy.types.Object:
    """Permanent Magdalena branch — saturated, specular."""
    bpy.ops.mesh.primitive_plane_add(size=1100, location=(220, 30, -0.08))
    river = bpy.context.active_object
    river.name = "RiverMagdalena"
    river.rotation_euler = (0, 0, math.radians(-12))
    river.data.materials.append(mat)
    return river


def add_flood_water(mat) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=1600, location=(-80, 40, 0))
    water = bpy.context.active_object
    water.name = "FloodWater"
    water.data.materials.append(mat)
    water.rotation_euler = (0, 0, math.radians(-8))
    return water


def add_river_lines(fc: dict, mat) -> None:
    coll = bpy.data.collections.new("RiverLines")
    bpy.context.scene.collection.children.link(coll)
    for i, feat in enumerate(fc.get("features", [])):
        coords = feat.get("geometry", {}).get("coordinates", [])
        if len(coords) < 2:
            continue
        curve = bpy.data.curves.new(f"river_{i}", "CURVE")
        curve.dimensions = "3D"
        poly = curve.splines.new("POLY")
        poly.points.add(len(coords) - 1)
        for j, (x, y) in enumerate(coords):
            poly.points[j].co = (x, y, 0.05, 1)
        obj = bpy.data.objects.new(f"river_{i}", curve)
        obj.data.bevel_depth = 1.5
        obj.data.materials.append(mat)
        coll.objects.link(obj)


def setup_lights() -> None:
    bpy.ops.object.light_add(type="SUN", location=(300, -220, 520))
    sun = bpy.context.active_object
    sun.data.energy = 2.8
    sun.data.color = (1.0, 0.98, 0.95)
    sun.rotation_euler = (math.radians(48), math.radians(8), math.radians(32))
    bpy.ops.object.light_add(type="AREA", location=(-280, 180, 260))
    fill = bpy.context.active_object
    fill.data.energy = 650
    fill.data.color = (0.82, 0.92, 1.0)
    bpy.ops.object.light_add(type="SUN", location=(-120, 380, 180))
    rim = bpy.context.active_object
    rim.data.energy = 0.85
    rim.data.color = (0.7, 0.85, 0.95)
    rim.rotation_euler = (math.radians(70), 0, math.radians(-150))


def setup_camera_rig(buildings: bpy.types.Object) -> tuple[bpy.types.Object, bpy.types.Object]:
    mins, maxs, radius = mesh_bbox(buildings)
    center = Vector(((mins.x + maxs.x) * 0.5, (mins.y + maxs.y) * 0.5, 8.0))

    bpy.ops.object.empty_add(type="PLAIN_AXES", location=center)
    orbit = bpy.context.active_object
    orbit.name = "Orbit"

    dist = max(radius * 2.8, 480.0)
    bpy.ops.object.camera_add()
    cam = bpy.context.active_object
    cam.name = "Camera"
    cam.parent = orbit
    # Elevated oblique: river (+X) and casco in frame (Magdalena side).
    cam.location = (dist * 0.55, -dist * 1.2, dist * 0.95)
    look_at = center + Vector((40, -20, 4))
    bpy.context.view_layer.update()
    to_target = look_at - cam.matrix_world.translation
    cam.rotation_euler = to_target.to_track_quat("-Z", "Y").to_euler()
    cam.data.lens = 24
    cam.data.sensor_width = 36
    cam.data.clip_end = 6000

    bpy.context.scene.camera = cam
    return orbit, cam


def text_size_for_frame(frame_h_px: int, fraction: float, cam: bpy.types.Object) -> float:
    """Blender font size (BU) for ~fraction of frame height."""
    dist = cam.location.length
    sensor_h = cam.data.sensor_height
    focal = cam.data.lens
    fov = 2.0 * math.atan(sensor_h / (2.0 * focal))
    view_h = 2.0 * dist * math.tan(fov / 2.0)
    return max(view_h * fraction, frame_h_px * fraction / 90.0)


def setup_titles(cam: bpy.types.Object, frame_h: int, duration_frames: int, fps: int) -> bpy.types.Object:
    dist = max(cam.location.length * 0.55, 6.0)
    main_size = max(text_size_for_frame(frame_h, 0.062, cam), 0.38)
    cap_size = max(text_size_for_frame(frame_h, 0.038, cam), 0.22)

    def build_card(name: str) -> bpy.types.Object:
        bpy.ops.object.empty_add(type="PLAIN_AXES")
        root = bpy.context.active_object
        root.name = name
        root.parent = cam
        root.location = (0.0, 0.0, -dist)
        root.rotation_euler = (0, 0, 0)

        band_w = 6.5
        band_h = 0.55
        bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
        band = bpy.context.active_object
        band.parent = root
        band.scale = (band_w, band_h, 1)
        band.location = (0.0, -1.55, 0.0)
        band.rotation_euler = (math.radians(90), 0, 0)
        band_mat = bpy.data.materials.new(f"{name}_band")
        band_mat.use_nodes = True
        nt = band_mat.node_tree
        bsdf = nt.nodes.get("Principled BSDF")
        bsdf.inputs["Base Color"].default_value = CTH["navy"]
        bsdf.inputs["Emission Color"].default_value = CTH["navy"]
        bsdf.inputs["Emission Strength"].default_value = 0.35
        bsdf.inputs["Roughness"].default_value = 1.0
        band.data.materials.append(band_mat)

        bpy.ops.object.text_add(location=(0, 0, 0))
        title = bpy.context.active_object
        title.parent = root
        title.data.body = "Mompox · Living Lab · escenario +2 m"
        title.data.align_x = "CENTER"
        title.data.size = main_size
        title.location = (-1.5, -1.52, 0.24)
        title.rotation_euler = (math.radians(90), 0, 0)
        title.data.extrude = 0.02
        tmat = make_mat(f"{name}_title", CTH["white"], roughness=0.3, specular=0.1)
        title.data.materials.append(tmat)

        bpy.ops.object.text_add(location=(0, 0, 0))
        cap = bpy.context.active_object
        cap.parent = root
        cap.data.body = "Simulación ilustrativa: inundación +2 m en el centro histórico (UNESCO)."
        cap.data.align_x = "CENTER"
        cap.data.size = cap_size
        cap.location = (-1.5, -1.78, 0.18)
        cap.rotation_euler = (math.radians(90), 0, 0)
        cap.data.extrude = 0.015
        cmat = make_mat(f"{name}_cap", CTH["sky"], roughness=0.35, specular=0.05)
        cap.data.materials.append(cmat)

        return root

    intro_end = min(int(1.8 * fps), duration_frames // 5)
    outro_start = max(duration_frames - int(2.2 * fps), intro_end + 10)
    intro = build_card("TitleIntro")
    outro = build_card("TitleOutro")

    for card, t0, t1 in ((intro, 1, intro_end), (outro, outro_start, duration_frames)):
        card.hide_render = False
        card.keyframe_insert("hide_render", frame=t0)
        card.hide_render = True
        card.keyframe_insert("hide_render", frame=t1)

    return intro


def setup_compositor_logo(cfg: dict, logo_path: str, intro_end: int, outro_start: int, total_frames: int) -> None:
    """Premultiplied-safe alpha-over; logo small, top-right, visible on title cards only."""
    sc = bpy.context.scene
    sc.use_nodes = True
    tree = sc.node_tree
    for n in list(tree.nodes):
        tree.nodes.remove(n)

    rl = tree.nodes.new("CompositorNodeRLayers")
    comp = tree.nodes.new("CompositorNodeComposite")
    over = tree.nodes.new("CompositorNodeAlphaOver")

    logo_img = bpy.data.images.load(logo_path, check_existing=True)
    logo_img.alpha_mode = "STRAIGHT"
    logo_img.colorspace_settings.name = "sRGB"

    img = tree.nodes.new("CompositorNodeImage")
    img.image = logo_img

    iw, ih = logo_img.size[0], logo_img.size[1]
    target_w = max(int(cfg["width"] * 0.10), 88)
    rel = target_w / max(iw, 1)
    scale = tree.nodes.new("CompositorNodeScale")
    scale.space = "RELATIVE"
    scale.inputs["X"].default_value = rel
    scale.inputs["Y"].default_value = rel

    xf = tree.nodes.new("CompositorNodeTransform")
    xf.inputs["X"].default_value = float(cfg["width"]) * 0.36
    xf.inputs["Y"].default_value = float(cfg["height"]) * 0.32

    mix = tree.nodes.new("CompositorNodeMixRGB")
    zero = tree.nodes.new("CompositorNodeRGB")
    zero.outputs[0].default_value = (0.0, 0.0, 0.0, 0.0)

    tree.links.new(img.outputs["Image"], scale.inputs["Image"])
    tree.links.new(scale.outputs["Image"], xf.inputs["Image"])
    tree.links.new(zero.outputs[0], mix.inputs[1])
    tree.links.new(xf.outputs["Image"], mix.inputs[2])
    tree.links.new(mix.outputs["Image"], over.inputs[1])
    tree.links.new(rl.outputs["Image"], over.inputs[2])
    tree.links.new(over.outputs["Image"], comp.inputs["Image"])

    if tree.animation_data is None:
        tree.animation_data_create()
    mix_fac = mix.inputs["Fac"]
    keys = [
        (1, 1.0),
        (intro_end, 1.0),
        (intro_end + 1, 0.0),
        (outro_start - 1, 0.0),
        (outro_start, 1.0),
        (total_frames, 1.0),
    ]
    for frame, val in keys:
        mix_fac.default_value = val
        mix_fac.keyframe_insert(data_path="default_value", frame=frame)


def animate_orbit(empty: bpy.types.Object, frames: int) -> None:
    empty.rotation_euler = (0, 0, 0)
    empty.keyframe_insert(data_path="rotation_euler", frame=1)
    empty.rotation_euler = (0, 0, math.radians(360))
    empty.keyframe_insert(data_path="rotation_euler", frame=frames)
    if empty.animation_data and empty.animation_data.action:
        for fcurve in empty.animation_data.action.fcurves:
            for kp in fcurve.keyframe_points:
                kp.interpolation = "LINEAR"


def animate_water(water: bpy.types.Object, fps: int, total_frames: int) -> None:
    intro = int(1.5 * fps)
    peak = total_frames - int(2.0 * fps)
    water.location.z = -0.05
    water.keyframe_insert(data_path="location", frame=1)
    water.keyframe_insert(data_path="location", frame=intro)
    water.location.z = 2.0
    water.keyframe_insert(data_path="location", frame=peak)
    water.keyframe_insert(data_path="location", frame=total_frames)
    if water.animation_data and water.animation_data.action:
        for fcurve in water.animation_data.action.fcurves:
            for kp in fcurve.keyframe_points:
                kp.interpolation = "BEZIER"


def configure_render(cfg: dict) -> None:
    sc = bpy.context.scene
    if bpy.app.version >= (4, 2, 0):
        sc.render.engine = "BLENDER_EEVEE_NEXT"
    else:
        sc.render.engine = "BLENDER_EEVEE"
    sc.render.resolution_x = cfg["width"]
    sc.render.resolution_y = cfg["height"]
    sc.render.fps = cfg["fps"]
    sc.frame_start = 1
    sc.frame_end = int(cfg["seconds"] * cfg["fps"])
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.65
    sc.view_settings.gamma = 1.08
    try:
        sc.eevee.taa_render_samples = 3
    except AttributeError:
        pass
    try:
        ee = sc.eevee
        for attr, val in (
            ("use_gtao", False),
            ("use_bloom", False),
            ("use_ssr", False),
            ("use_soft_shadows", False),
        ):
            if hasattr(ee, attr):
                setattr(ee, attr, val)
    except AttributeError:
        pass


def main() -> None:
    cfg = parse_args()
    out_dir = Path(cfg["output_dir"])
    out_dir.mkdir(parents=True, exist_ok=True)
    frames_dir = out_dir / "frames"
    frames_dir.mkdir(exist_ok=True)

    buildings_path = DATA / "buildings_local.geojson"
    water_path = DATA / "waterways_local.geojson"
    if not buildings_path.is_file():
        raise SystemExit(f"Missing {buildings_path}; run fetch_data.py first")

    with buildings_path.open() as f:
        buildings_fc = json.load(f)
    water_fc = {"type": "FeatureCollection", "features": []}
    if water_path.is_file():
        with water_path.open() as f:
            water_fc = json.load(f)

    clear_scene()
    sc = bpy.context.scene
    world = bpy.data.worlds.new("CTHWorld")
    sc.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = CTH["navy"]
    bg.inputs[1].default_value = 1.0

    mats = {
        "bld": make_mat("Buildings", CTH["white"], roughness=0.55, specular=0.25),
        "terrain": make_mat("Terrain", CTH["lime"], roughness=0.82, specular=0.12),
        "river": make_mat("RiverMagdalena", CTH["accent"], roughness=0.06, specular=0.65, ior=1.33),
        "flood": make_flood_water_mat(),
        "line": make_mat("RiverLine", CTH["deep"], roughness=0.2, specular=0.5),
    }

    buildings = add_buildings(buildings_fc, mats["bld"])
    add_terrain_flat(mats["terrain"])
    add_river_lines(water_fc, mats["line"])
    add_river_surface(mats["river"])
    flood = add_flood_water(mats["flood"])
    setup_lights()

    orbit, cam = setup_camera_rig(buildings)
    configure_render(cfg)
    total_frames = sc.frame_end
    intro_end = min(int(1.8 * cfg["fps"]), total_frames // 5)
    outro_start = max(total_frames - int(2.2 * cfg["fps"]), intro_end + 10)

    animate_orbit(orbit, total_frames)
    animate_water(flood, cfg["fps"], total_frames)
    setup_titles(cam, cfg["height"], total_frames, cfg["fps"])

    if os.environ.get("CTH_SKIP_COMPOSITOR") != "1":
        logo = cfg["logo"]
        if Path(logo).is_file():
            setup_compositor_logo(cfg, logo, intro_end, outro_start, total_frames)
    else:
        bpy.context.scene.use_nodes = False

    sc.render.filepath = str(frames_dir / "frame_")
    log_path = out_dir / "render_stats.json"

    still = cfg.get("still_frame")
    t0 = time.perf_counter()
    if still is not None:
        sc.frame_set(still)
        sc.render.filepath = str(frames_dir / f"frame_{still:04d}")
        bpy.ops.render.render(write_still=True)
        wall = time.perf_counter() - t0
        stats = {"still_frame": still, "wall_seconds": round(wall, 3)}
    else:
        bpy.ops.render.render(animation=True)
        wall = time.perf_counter() - t0
        per_frame = wall / max(total_frames, 1)
        stats = {
            "engine": sc.render.engine,
            "frames": total_frames,
            "fps": cfg["fps"],
            "resolution": [cfg["width"], cfg["height"]],
            "wall_seconds": round(wall, 3),
            "seconds_per_frame": round(per_frame, 4),
            "building_count": len(buildings_fc.get("features", [])),
            "view_transform": sc.view_settings.view_transform,
        }
    log_path.write_text(json.dumps(stats, indent=2), encoding="utf-8")
    print(json.dumps(stats))


if __name__ == "__main__":
    main()