#!/usr/bin/env python3
"""One-frame EEVEE smoke template for headless VPS renders.

Run:
  blender -b --factory-startup -P render_template.py -- --output /tmp/smoke_####.png
"""
from __future__ import annotations

import argparse
import logging
import sys

import bpy

LOG = logging.getLogger("cth.blender.smoke")


def srgb_to_linear(c: float) -> float:
    """IEC 61966-2-1: sRGB companding → scene-linear for Blender material inputs."""
    if c <= 0.04045:
        return c / 12.92
    return ((c + 0.055) / 1.055) ** 2.4


def hex_to_rgba_linear(hex_color: str) -> tuple[float, float, float, float]:
    h = hex_color.lstrip("#")
    channels = [int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    return (*[srgb_to_linear(c) for c in channels], 1.0)


def _configure_logging() -> None:
    logging.basicConfig(
        level=logging.INFO,
        format="%(levelname)s %(name)s: %(message)s",
        stream=sys.stderr,
    )


def _set_eevee_engine(scene: bpy.types.Scene) -> None:
    if bpy.app.version >= (5, 0, 0):
        scene.render.engine = "BLENDER_EEVEE"
    elif bpy.app.version >= (4, 2, 0):
        scene.render.engine = "BLENDER_EEVEE_NEXT"
    else:
        scene.render.engine = "BLENDER_EEVEE"


def _parse_args(argv: list[str]) -> argparse.Namespace:
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", default="/tmp/cth_smoke_####.png")
    parser.add_argument("--resolution", type=int, default=960)
    return parser.parse_args(argv)


def main() -> int:
    _configure_logging()
    args = _parse_args(sys.argv)

    scene = bpy.context.scene
    _set_eevee_engine(scene)
    scene.render.resolution_x = args.resolution
    scene.render.resolution_y = int(args.resolution * 9 / 16)
    scene.render.resolution_percentage = 100
    scene.render.film_transparent = False
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = args.output
    scene.frame_set(1)

    if scene.eevee is not None:
        scene.eevee.taa_render_samples = 32
        scene.eevee.use_motion_blur = False

    bpy.ops.mesh.primitive_torus_add(
        major_radius=1.0,
        minor_radius=0.35,
        location=(0.0, 0.0, 0.0),
    )
    obj = bpy.context.active_object
    mat = bpy.data.materials.new(name="CTH_DonutSmoke")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = hex_to_rgba_linear("#0C498A")
        bsdf.inputs["Roughness"].default_value = 0.45
    obj.data.materials.append(mat)

    bpy.ops.object.light_add(type="SUN", location=(4.0, -4.0, 6.0))
    sun = bpy.context.active_object
    sun.data.energy = 3.0

    cam_data = bpy.data.cameras.new("SmokeCam")
    cam = bpy.data.objects.new("SmokeCam", cam_data)
    scene.collection.objects.link(cam)
    scene.camera = cam
    cam.location = (0.0, -5.0, 2.2)
    cam.rotation_euler = (1.1, 0.0, 0.0)

    LOG.info("Rendering frame 1 → %s", args.output)
    try:
        bpy.ops.render.render(write_still=True)
    except Exception:
        LOG.exception("Render failed")
        return 1

    LOG.info("Done")
    return 0


if __name__ == "__main__":
    sys.exit(main())