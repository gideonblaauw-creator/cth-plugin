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
        else:
            i += 1
    return out


# CTH palette
NAVY = (0.043, 0.165, 0.290, 1.0)  # #0B2A4A
CYAN = (0.0, 0.663, 0.808, 1.0)  # #00A9CE
GREEN = (0.400, 0.576, 0.329, 1.0)  # #669348 accent
WHITE = (0.92, 0.94, 0.96, 1.0)
WATER = (0.412, 0.710, 0.980, 0.55)  # translucent blue


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.system.use_gpu_subdivision = False


def make_mat(name: str, color, alpha: float = 1.0, emit: float = 0.0) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Alpha"].default_value = alpha
    if emit > 0:
        bsdf.inputs["Emission Color"].default_value = color
        bsdf.inputs["Emission Strength"].default_value = emit
    if alpha < 1.0:
        mat.blend_method = "BLEND"
    return mat


def add_buildings(buildings_fc: dict, mat) -> bpy.types.Object:
    """Single merged mesh — much faster under headless Eevee than hundreds of objects."""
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


def add_terrain_flat(mat) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=1400, location=(0, 0, -0.2))
    ground = bpy.context.active_object
    ground.name = "Terrain"
    ground.data.materials.append(mat)
    return ground


def add_water(mat) -> bpy.types.Object:
    bpy.ops.mesh.primitive_plane_add(size=900, location=(120, -40, 0))
    water = bpy.context.active_object
    water.name = "Water"
    water.data.materials.append(mat)
    water.rotation_euler = (0, 0, math.radians(-18))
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
            poly.points[j].co = (x, y, 0.15, 1)
        obj = bpy.data.objects.new(f"river_{i}", curve)
        obj.data.bevel_depth = 0.0
        obj.data.materials.append(mat)
        coll.objects.link(obj)


def setup_lights() -> None:
    bpy.ops.object.light_add(type="SUN", location=(200, -200, 400))
    sun = bpy.context.active_object
    sun.data.energy = 3.2
    sun.rotation_euler = (math.radians(55), math.radians(15), math.radians(35))
    bpy.ops.object.light_add(type="AREA", location=(-150, 120, 180))
    fill = bpy.context.active_object
    fill.data.energy = 800
    fill.data.color = (0.75, 0.88, 0.95)


def setup_camera(orbit_empty: bpy.types.Object) -> bpy.types.Object:
    bpy.ops.object.camera_add(location=(280, -280, 95))
    cam = bpy.context.active_object
    cam.data.lens = 32
    cam.parent = orbit_empty
    cam.rotation_euler = (math.radians(62), 0, math.radians(38))
    bpy.context.scene.camera = cam
    return cam


def setup_titles(cam: bpy.types.Object, logo_path: str, duration_frames: int, fps: int) -> None:
    logo_img = None
    if Path(logo_path).is_file():
        logo_img = bpy.data.images.load(logo_path)
        logo_img.alpha_mode = "STRAIGHT"

    intro = make_title_card(cam, "TitleIntro", logo_img, overlay_location=(-0.2, 0.15, -2.6))
    outro = make_title_card(cam, "TitleOutro", logo_img, overlay_location=(-0.2, 0.15, -2.6))
    intro_end = min(int(1.8 * fps), duration_frames // 5)
    outro_start = max(duration_frames - int(2.0 * fps), intro_end + 10)

    for card, show_start, show_end in ((intro, 1, intro_end), (outro, outro_start, duration_frames)):
        card.hide_render = False
        card.keyframe_insert("hide_render", frame=show_start)
        card.hide_render = True
        card.keyframe_insert("hide_render", frame=show_end)


def make_title_card(cam, name: str, logo_img, overlay_location) -> bpy.types.Object:
    bpy.ops.object.empty_add(type="PLAIN_AXES")
    root = bpy.context.active_object
    root.name = name
    root.parent = cam
    root.location = overlay_location

    if logo_img:
        bpy.ops.mesh.primitive_plane_add(size=0.55, location=(0, 0, 0))
        logo_plane = bpy.context.active_object
        logo_plane.parent = root
        logo_plane.location = (0, 0.35, 0)
        mat = bpy.data.materials.new(f"{name}_logo")
        mat.use_nodes = True
        nodes = mat.node_tree.nodes
        links = mat.node_tree.links
        for n in list(nodes):
            nodes.remove(n)
        out = nodes.new("ShaderNodeOutputMaterial")
        emit = nodes.new("ShaderNodeEmission")
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = logo_img
        links.new(tex.outputs["Color"], emit.inputs["Color"])
        links.new(emit.outputs["Emission"], out.inputs["Surface"])
        logo_plane.data.materials.append(mat)

    bpy.ops.object.text_add(location=(0, -0.35, 0))
    txt = bpy.context.active_object
    txt.parent = root
    txt.data.body = "Mompox · Living Lab · escenario +2 m"
    txt.data.align_x = "CENTER"
    txt.data.size = 0.11
    txt.rotation_euler = (math.radians(90), 0, 0)
    tmat = make_mat(f"{name}_text", WHITE, emit=1.2)
    txt.data.materials.append(tmat)
    return root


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
    intro = int(2.0 * fps)
    outro = total_frames - int(1.5 * fps)
    water.location.z = 0.0
    water.keyframe_insert(data_path="location", frame=intro)
    water.location.z = 2.0
    water.keyframe_insert(data_path="location", frame=outro)
    if water.animation_data and water.animation_data.action:
        for fcurve in water.animation_data.action.fcurves:
            for kp in fcurve.keyframe_points:
                kp.interpolation = "BEZIER"


def configure_render(cfg: dict) -> None:
    sc = bpy.context.scene
    sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.render.resolution_x = cfg["width"]
    sc.render.resolution_y = cfg["height"]
    sc.render.fps = cfg["fps"]
    sc.frame_start = 1
    sc.frame_end = int(cfg["seconds"] * cfg["fps"])
    sc.render.image_settings.file_format = "PNG"
    sc.render.image_settings.color_mode = "RGBA"
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Filmic"
    sc.view_settings.look = "Medium High Contrast"
    try:
        sc.eevee.taa_render_samples = 4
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
    bg.inputs[0].default_value = NAVY
    bg.inputs[1].default_value = 0.9

    mats = {
        "bld": make_mat("Buildings", WHITE),
        "terrain": make_mat("Terrain", (0.55, 0.62, 0.52, 1.0)),
        "water": make_mat("Water", WATER, alpha=WATER[3]),
        "river": make_mat("River", CYAN),
        "accent": make_mat("Accent", GREEN),
    }

    add_terrain_flat(mats["terrain"])
    add_river_lines(water_fc, mats["river"])
    bld_root = add_buildings(buildings_fc, mats["bld"])
    # Orbit spins around town centre; buildings object is the visual anchor at origin.
    water = add_water(mats["water"])
    setup_lights()

    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0, 0, 0))
    orbit = bpy.context.active_object
    orbit.name = "Orbit"
    cam = setup_camera(orbit)
    configure_render(cfg)
    total_frames = sc.frame_end
    animate_orbit(orbit, total_frames)
    animate_water(water, cfg["fps"], total_frames)
    setup_titles(cam, cfg["logo"], total_frames, cfg["fps"])

    sc.render.filepath = str(frames_dir / "frame_")
    log_path = out_dir / "render_stats.json"

    t0 = time.perf_counter()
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
    }
    log_path.write_text(json.dumps(stats, indent=2), encoding="utf-8")
    print(json.dumps(stats))


if __name__ == "__main__":
    main()