#!/usr/bin/env python3
"""Parametric KUO SIGR smart waste bin — Phase 1 CAD (CadQuery, headless).

Exports STEP/STL/GLB and orthographic SVG review sheets. No Blender render in this script.
"""
from __future__ import annotations

import json
import math
import sys
from dataclasses import dataclass, field
from pathlib import Path
from typing import Callable, Dict, List, Tuple

import cadquery as cq
from cadquery import exporters


# --- Params (all linear dimensions mm, angles degrees unless noted) ---
@dataclass
class Params:
    """Plausible public-space bin ~60×60×110 cm — ASSUMPTION [PENDIENTE confirmar con KUO]."""

    base_w: float = 600.0
    base_d: float = 600.0
    base_h: float = 450.0
    wall_t: float = 10.0
    divider_t: float = 6.0
    floor_label_t: float = 3.0

    frame_rise: float = 380.0  # base top → dome ring plane
    strut_section: float = 14.0
    strut_inset: float = 28.0  # from outer shell corner

    dome_r: float = 265.0
    dome_t: float = 4.0
    top_opening_d: float = 110.0

    iris_outer_d: float = 210.0
    iris_blade_count: int = 6
    iris_open: float = 0.0  # 0 closed … 1 fully open (phase-2 keyframe)

    funnel_top_r: float = 95.0
    funnel_bot_r: float = 38.0
    funnel_h: float = 140.0
    chute_len: float = 260.0
    chute_width: float = 52.0
    chute_drop_deg: float = 32.0
    rotor_angle_deg: float = 90.0  # 0=+Y front; 90 points to +X (Potential quadrant in ref)

    camera_plate: float = 88.0
    camera_t: float = 5.0
    pcb_w: float = 56.0
    pcb_d: float = 85.0
    cable_r: float = 2.0

    bottle_h: float = 200.0
    bottle_r: float = 32.0


P = Params()

# Materials (sRGB hex) — KUO clip colours + Datalab accents where unspecified
COLORS = {
    "base_shell": "#E8EEF2",
    "dividers": "#D0DCE4",
    "floor_usable": "#5CB85C",
    "floor_potential": "#F0AD4E",
    "floor_non_usable": "#6C757D",
    "floor_quadrant_4": "#B8C4CC",  # [PENDIENTE] label text unknown
    "struts_frame": "#9AA5AD",
    "dome": "#C8E8FF",
    "camera_pcb": "#2E7D32",
    "camera_mount": "#2B2B2B",
    "cable": "#1A1A1A",
    "iris_blade": "#222222",
    "iris_ring": "#333333",
    "funnel": "#F5F5F5",
    "chute": "#FF6B00",
    "pet_bottle": "#A8D8FF",
    "accent_datalab": "#0C498A",
}


def _z_base_top() -> float:
    return P.base_h


def _rotor_pivot_z() -> float:
    return _z_base_top() + P.frame_rise * 0.55


def _iris_z() -> float:
    return _z_base_top() + P.frame_rise * 0.92


def _dome_center_z() -> float:
    return _z_base_top() + P.frame_rise + P.dome_r * 0.35


def _hex_to_rgb_f(h: str) -> Tuple[float, float, float]:
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))  # type: ignore


def build_base_shell() -> cq.Workplane:
    outer = cq.Workplane("XY").box(P.base_w, P.base_d, P.base_h, centered=(True, True, False))
    inner = (
        cq.Workplane("XY")
        .box(
            P.base_w - 2 * P.wall_t,
            P.base_d - 2 * P.wall_t,
            P.base_h - P.floor_label_t,
            centered=(True, True, False),
        )
        .translate((0, 0, P.floor_label_t))
    )
    return outer.cut(inner)


def build_dividers() -> cq.Workplane:
    h = P.base_h - P.floor_label_t - 8
    z0 = P.floor_label_t + 4
    x_div = cq.Workplane("XY").box(P.divider_t, P.base_d - 2 * P.wall_t - 4, h).translate((0, 0, z0))
    y_div = cq.Workplane("XY").box(P.base_w - 2 * P.wall_t - 4, P.divider_t, h).translate((0, 0, z0))
    return x_div.union(y_div)


def _floor_pad(color_key: str, cx: float, cy: float) -> cq.Workplane:
    qw = (P.base_w - 2 * P.wall_t - P.divider_t) / 2 - 4
    qd = (P.base_d - 2 * P.wall_t - P.divider_t) / 2 - 4
    pad = (
        cq.Workplane("XY")
        .box(qw, qd, P.floor_label_t, centered=(True, True, False))
        .translate((cx, cy, 0.5))
    )
    return pad


def build_floor_labels() -> Dict[str, cq.Workplane]:
    """Four coloured floor plates; 4th quadrant label [PENDIENTE] in pitch PDF."""
    ox = (P.divider_t / 2 + (P.base_w - 2 * P.wall_t) / 4)
    oy = (P.divider_t / 2 + (P.base_d - 2 * P.wall_t) / 4)
    return {
        "floor_label_usable": _floor_pad("floor_usable", -ox, oy),
        "floor_label_potential": _floor_pad("floor_potential", ox, oy),
        "floor_label_non_usable": _floor_pad("floor_non_usable", ox, -oy),
        "floor_label_quadrant_4": _floor_pad("floor_quadrant_4", -ox, -oy),
    }


def _strut(length: float, lean_x: float, lean_y: float, base_x: float, base_y: float) -> cq.Workplane:
    """Tapered rectangular strut from base corner toward dome ring."""
    z1 = _z_base_top()
    z2 = z1 + P.frame_rise
    top_x = base_x * 0.55 + lean_x
    top_y = base_y * 0.55 + lean_y
    sec = P.strut_section
    bottom = (
        cq.Workplane("XY")
        .box(sec, sec, 4, centered=(True, True, False))
        .translate((base_x, base_y, z1))
    )
    top = (
        cq.Workplane("XY")
        .box(sec * 0.85, sec * 0.85, 4, centered=(True, True, False))
        .translate((top_x, top_y, z2 - 4))
    )
    mid_z = (z1 + z2) / 2
    mid = (
        cq.Workplane("XY")
        .box(sec * 0.92, sec * 0.92, z2 - z1 - 8, centered=(True, True, False))
        .translate(((base_x + top_x) / 2, (base_y + top_y) / 2, z1 + 4))
    )
    return bottom.union(mid).union(top)


def build_struts_frame() -> cq.Workplane:
    hw = P.base_w / 2 - P.strut_inset
    hd = P.base_d / 2 - P.strut_inset
    s1 = _strut(P.frame_rise, -20, 20, -hw, hd)
    s2 = _strut(P.frame_rise, 20, 20, hw, hd)
    s3 = _strut(P.frame_rise, 20, -20, hw, -hd)
    s4 = _strut(P.frame_rise, -20, -20, -hw, -hd)
    z_ring = _z_base_top() + P.frame_rise
    ring = (
        cq.Workplane("XY")
        .circle(P.dome_r * 0.55)
        .circle(P.dome_r * 0.55 - 12)
        .extrude(10)
        .translate((0, 0, z_ring))
    )
    bracket = cq.Workplane("XY").box(22, 10, 8).translate((hw, hd, _z_base_top()))
    brackets = bracket.union(bracket.translate((-2 * hw, 0, 0))).union(bracket.translate((0, -2 * hd, 0))).union(
        bracket.translate((-2 * hw, -2 * hd, 0))
    )
    return s1.union(s2).union(s3).union(s4).union(ring).union(brackets)


def build_dome() -> cq.Workplane:
    zc = _dome_center_z()
    outer = cq.Workplane("XZ").sphere(P.dome_r).translate((0, 0, zc))
    clip_bot = cq.Workplane("XY").box(P.dome_r * 3, P.dome_r * 3, zc - P.dome_r + 40, centered=(True, True, False))
    clip_top = (
        cq.Workplane("XY")
        .box(P.dome_r * 3, P.dome_r * 3, 2000, centered=(True, True, False))
        .translate((0, 0, zc + P.dome_r - 25))
    )
    shell = outer.cut(clip_bot).cut(clip_top)
    hole = (
        cq.Workplane("XY")
        .circle(P.top_opening_d / 2)
        .extrude(P.dome_r)
        .translate((0, 0, zc + P.dome_r - P.dome_t - 40))
    )
    return shell.cut(hole)


def build_camera_pcb() -> cq.Workplane:
    zc = _dome_center_z() + P.dome_r - 8
    mount = (
        cq.Workplane("XY")
        .box(P.camera_plate, P.camera_plate, P.camera_t, centered=(True, True, False))
        .translate((0, 0, zc))
    )
    pcb = (
        cq.Workplane("XY")
        .box(P.pcb_w, P.pcb_d, 2.5, centered=(True, True, False))
        .translate((0, -8, zc + P.camera_t))
    )
    return mount.union(pcb)


def build_cable() -> cq.Workplane:
    z1 = _dome_center_z() + P.dome_r * 0.5
    z2 = _z_base_top() + 40
    path = cq.Workplane("XY").moveTo(P.dome_r * 0.35, P.dome_r * 0.1).lineTo(P.dome_r * 0.45, 0).lineTo(
        P.base_w / 2 - P.strut_inset, -P.base_d / 2 + P.strut_inset
    )
    # Simplified: vertical drop along back-right strut
    seg = (
        cq.Workplane("XY")
        .circle(P.cable_r)
        .extrude(-(z1 - z2))
        .translate((P.base_w / 2 - P.strut_inset - 6, -P.base_d / 2 + P.strut_inset + 6, z1))
    )
    return seg


def _iris_blade(i: int, n: int, open_amt: float) -> cq.Workplane:
    """Single iris leaf; open_amt rotates blade outward from center."""
    z = _iris_z()
    r_o = P.iris_outer_d / 2
    r_i = 22
    span = math.pi / n * 0.85
    base_ang = (2 * math.pi * i) / n
    open_ang = open_amt * math.radians(28)
    ang = base_ang + open_ang
    blade = (
        cq.Workplane("XY")
        .moveTo(r_i * math.cos(ang), r_i * math.sin(ang))
        .lineTo(r_o * math.cos(ang - span / 2), r_o * math.sin(ang - span / 2))
        .lineTo(r_o * math.cos(ang + span / 2), r_o * math.sin(ang + span / 2))
        .close()
        .extrude(6)
        .translate((0, 0, z))
    )
    return blade


def build_iris_parts() -> Dict[str, cq.Workplane]:
    parts: Dict[str, cq.Workplane] = {}
    n = P.iris_blade_count
    for i in range(n):
        parts[f"iris_blade_{i+1:02d}"] = _iris_blade(i, n, P.iris_open)
    parts["iris_ring"] = (
        cq.Workplane("XY")
        .circle(P.iris_outer_d / 2 + 4)
        .circle(P.iris_outer_d / 2 - 6)
        .extrude(5)
        .translate((0, 0, _iris_z() - 2))
    )
    return parts


def build_funnel() -> cq.Workplane:
    z0 = _rotor_pivot_z() - P.funnel_h * 0.3
    return (
        cq.Workplane("XY")
        .circle(P.funnel_top_r)
        .workplane(offset=P.funnel_h)
        .circle(P.funnel_bot_r)
        .loft()
        .translate((0, 0, z0))
    )


def build_chute() -> cq.Workplane:
    """Orange half-pipe segment; positioned after funnel along -Y default."""
    drop = math.radians(P.chute_drop_deg)
    path = cq.Workplane("XZ").moveTo(0, 0).lineTo(0, -math.sin(drop) * P.chute_len).lineTo(
        P.chute_len, -math.sin(drop) * P.chute_len
    )
    profile = cq.Workplane("YZ").moveTo(0, 0).threePointArc((P.chute_width / 2, P.chute_width / 4), (0, P.chute_width / 2))
    chute = (
        cq.Workplane("XY")
        .box(P.chute_len, P.chute_width, P.chute_width * 0.35, centered=(False, True, True))
        .translate((P.funnel_bot_r * 0.5, -P.chute_width / 2, _rotor_pivot_z() - P.funnel_h * 0.1))
    )
    return chute


def build_pet_bottle() -> cq.Workplane:
    z = _iris_z() + 12
    body = cq.Workplane("XY").circle(P.bottle_r).extrude(P.bottle_h * 0.75).translate((0, 0, z))
    neck = (
        cq.Workplane("XY")
        .circle(P.bottle_r * 0.45)
        .extrude(P.bottle_h * 0.25)
        .translate((0, 0, z + P.bottle_h * 0.75))
    )
    return body.union(neck)


def part_builders() -> Dict[str, Callable[[], cq.Workplane]]:
    floors = build_floor_labels()
    iris = build_iris_parts()
    builders: Dict[str, Callable[[], cq.Workplane]] = {
        "base_shell": build_base_shell,
        "dividers": build_dividers,
        "struts_frame": build_struts_frame,
        "dome": build_dome,
        "camera_pcb": build_camera_pcb,
        "cable": build_cable,
        "funnel": build_funnel,
        "chute": build_chute,
        "pet_bottle": build_pet_bottle,
        **{k: (lambda p=v: p) for k, v in floors.items()},
        **{k: (lambda p=v: p) for k, v in iris.items()},
    }
    return builders


def color_for_part(name: str) -> str:
    if name.startswith("floor_label_usable"):
        return COLORS["floor_usable"]
    if name.startswith("floor_label_potential"):
        return COLORS["floor_potential"]
    if name.startswith("floor_label_non_usable"):
        return COLORS["floor_non_usable"]
    if name.startswith("floor_label_quadrant"):
        return COLORS["floor_quadrant_4"]
    if name.startswith("iris_blade") or name == "iris_ring":
        return COLORS["iris_blade"] if name.startswith("iris_blade") else COLORS["iris_ring"]
    return COLORS.get(name, "#CCCCCC")


def export_step_stl(parts: Dict[str, cq.Workplane], out_dir: Path) -> None:
    step_dir = out_dir / "step" / "parts"
    stl_dir = out_dir / "stl" / "parts"
    step_dir.mkdir(parents=True, exist_ok=True)
    stl_dir.mkdir(parents=True, exist_ok=True)

    assy = cq.Assembly()
    for name, wp in sorted(parts.items()):
        loc = cq.Location()
        if name in ("funnel", "chute"):
            loc = cq.Location(cq.Vector(0, 0, 0), cq.Vector(0, 0, 1), P.rotor_angle_deg)
        assy.add(wp, name=name, loc=loc, color=cq.Color(*_hex_to_rgb_f(color_for_part(name))))
        exporters.export(wp, str(step_dir / f"{name}.step"))
        exporters.export(wp, str(stl_dir / f"{name}.stl"), tolerance=0.2, angularTolerance=0.2)

    assy.save(str(out_dir / "step" / "kuo_sigr_assembly.step"))


def export_svg_views(compound: cq.Workplane, svg_dir: Path) -> List[Path]:
    svg_dir.mkdir(parents=True, exist_ok=True)
    views = {
        "front": (0, -1, 0),
        "side": (1, 0, 0),
        "top": (0, 0, 1),
        "iso": (1, -1, 1),
    }
    paths = []
    opts_base = {"width": 900, "height": 900, "marginLeft": 40, "marginTop": 40, "showAxes": False, "strokeWidth": 0.6}
    val = compound.val()
    for label, direction in views.items():
        p = svg_dir / f"view_{label}.svg"
        exporters.export(val, str(p), opt={**opts_base, "projectionDir": direction})
        paths.append(p)
    return paths


def export_glb(parts: Dict[str, cq.Workplane], glb_path: Path) -> None:
    import trimesh

    scene = trimesh.Scene()
    for name, wp in parts.items():
        stl_bytes = Path("/tmp") / f"_kuo_{name}.stl"
        exporters.export(wp, str(stl_bytes), tolerance=0.25, angularTolerance=0.25)
        mesh = trimesh.load_mesh(stl_bytes)
        rgb = [int(c * 255) for c in _hex_to_rgb_f(color_for_part(name))] + [255]
        mesh.visual.vertex_colors = rgb
        transform = trimesh.transformations.identity_matrix()
        if name in ("funnel", "chute"):
            angle = math.radians(P.rotor_angle_deg)
            rot = trimesh.transformations.rotation_matrix(angle, [0, 0, 1], point=[0, 0, _rotor_pivot_z()])
            transform = rot
        scene.add_geometry(mesh, node_name=name, transform=transform)
        stl_bytes.unlink(missing_ok=True)

    glb_path.parent.mkdir(parents=True, exist_ok=True)
    scene.export(str(glb_path))


def build_compound(parts: Dict[str, cq.Workplane]) -> cq.Workplane:
    compound = None
    for wp in parts.values():
        compound = wp if compound is None else compound.union(wp)
    return compound


def write_params_json(out_dir: Path) -> None:
    d = {k: getattr(P, k) for k in P.__dataclass_fields__}
    d["_note"] = "ASSUMPTION [PENDIENTE confirmar con KUO] for all numeric values"
    (out_dir / "params.snapshot.json").write_text(json.dumps(d, indent=2) + "\n", encoding="utf-8")


def svg_to_png(svg_dir: Path, png_dir: Path) -> List[Path]:
    import cairosvg

    png_dir.mkdir(parents=True, exist_ok=True)
    out: List[Path] = []
    for svg in sorted(svg_dir.glob("view_*.svg")):
        png = png_dir / f"{svg.stem}.png"
        cairosvg.svg2png(url=str(svg), write_to=str(png), output_width=900, output_height=900)
        out.append(png)
    return out


def main() -> int:
    repo = Path(__file__).resolve().parents[2]
    out_dir = repo / "tools" / "kuo-sigr-cad" / "exports"
    review_svg = repo / "docs" / "datalab" / "kuo-sigr-rebuild" / "cad-review" / "svg"
    review_png = repo / "docs" / "datalab" / "kuo-sigr-rebuild" / "cad-review" / "png"
    out_dir.mkdir(parents=True, exist_ok=True)

    builders = part_builders()
    parts: Dict[str, cq.Workplane] = {name: fn() for name, fn in builders.items()}

    write_params_json(out_dir)
    export_step_stl(parts, out_dir)
    export_glb(parts, out_dir / "glb" / "kuo_sigr_assembly.glb")

    compound = build_compound(parts)
    export_svg_views(compound, review_svg)
    svg_to_png(review_svg, review_png)

    manifest = {
        "parts": sorted(parts.keys()),
        "assembly_step": str(out_dir / "step" / "kuo_sigr_assembly.step"),
        "assembly_glb": str(out_dir / "glb" / "kuo_sigr_assembly.glb"),
        "review_png": [str(review_png / f"view_{v}.png") for v in ("front", "side", "top", "iso")],
    }
    (out_dir / "MANIFEST.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print(f"Exported {len(parts)} parts → {out_dir}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())