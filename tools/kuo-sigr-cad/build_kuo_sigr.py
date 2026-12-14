#!/usr/bin/env python3
"""Parametric KUO SIGR smart waste bin — Phase 1 CAD (CadQuery, headless).

Exports STEP/STL/GLB and orthographic SVG review sheets. No Blender render in this script.
"""
from __future__ import annotations

import json
import math
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Dict, List, Tuple

import cadquery as cq
from cadquery import exporters

# Height cited: 09_Presentacion_KUO_Pitch_Dataton.pdf — sim slide “~90 cm de alto”.
HEIGHT_SOURCE = (
    "09_Presentacion_KUO_Pitch_Dataton.pdf (KUO pitch): "
    "'Simulación del modelo 3D armado · ~90 cm de alto'"
)


@dataclass
class Params:
    """Envelope scaled to ~900 mm tall per pitch; other dims ASSUMPTION [PENDIENTE confirmar con KUO]."""

    overall_height_mm: float = 900.0
    base_w: float = 520.0
    base_d: float = 520.0
    base_h: float = 360.0
    wall_t: float = 10.0
    divider_t: float = 5.0
    floor_label_t: float = 3.0
    inner_margin: float = 4.0

    frame_rise: float = 270.0  # base top → dome equator / ring plane
    ring_r: float = 195.0
    ring_h: float = 12.0
    strut_section: float = 12.0

    dome_r: float = 270.0  # base_h + frame_rise + dome_r = 900
    top_opening_d: float = 100.0

    iris_outer_d: float = 185.0
    iris_blade_count: int = 6
    iris_open: float = 0.0

    funnel_top_r: float = 82.0
    funnel_bot_r: float = 32.0
    funnel_h: float = 110.0
    chute_len: float = 200.0
    chute_width: float = 46.0
    chute_drop_deg: float = 30.0
    rotor_angle_deg: float = 90.0  # Potential compartment (pitch: 90°)

    camera_plate: float = 76.0
    camera_t: float = 4.0
    pcb_w: float = 50.0
    pcb_d: float = 76.0
    cable_r: float = 1.8

    bottle_h: float = 145.0
    bottle_r: float = 28.0

    sanity_envelope_xy_pad: float = 5.0
    sanity_joint_tol_mm: float = 2.0
    sanity_dome_xy_tol_mm: float = 5.0


P = Params()

COLORS = {
    "base_shell": "#E8EEF2",
    "dividers": "#D0DCE4",
    "floor_usable": "#5CB85C",
    "floor_potential": "#F0AD4E",
    "floor_non_usable": "#6C757D",
    "floor_quadrant_4": "#B8C4CC",
    "struts_frame": "#9AA5AD",
    "dome": "#C8E8FF",
    "camera_pcb": "#2E7D32",
    "cable": "#1A1A1A",
    "iris_blade": "#222222",
    "iris_ring": "#333333",
    "funnel": "#F5F5F5",
    "chute": "#FF6B00",
    "pet_bottle": "#A8D8FF",
}

# Strut endpoint metadata for sanity checks (filled by build_struts_frame)
STRUT_SEGMENTS: List[Tuple[Tuple[float, float, float], Tuple[float, float, float]]] = []


def _inner_w() -> float:
    return P.base_w - 2 * P.wall_t


def _inner_d() -> float:
    return P.base_d - 2 * P.wall_t


def _z_base_top() -> float:
    return P.base_h


def _z_ring() -> float:
    return _z_base_top() + P.frame_rise


def _z_dome_equator() -> float:
    return _z_ring()


def _z_dome_apex() -> float:
    return _z_dome_equator() + P.dome_r


def _z_iris() -> float:
    return _z_dome_apex() - P.dome_r * 0.42


def _z_rotor_pivot() -> float:
    return _z_iris() - 35.0


def _quarter_offset() -> Tuple[float, float]:
    iw, id_ = _inner_w(), _inner_d()
    ox = (iw - P.divider_t) / 4.0
    oy = (id_ - P.divider_t) / 4.0
    return ox, oy


def _hex_to_rgb_f(h: str) -> Tuple[float, float, float]:
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) / 255.0 for i in (0, 2, 4))  # type: ignore


def _bbox(wp: cq.Workplane) -> Tuple[float, float, float, float, float, float]:
    bb = wp.val().BoundingBox()
    return bb.xmin, bb.xmax, bb.ymin, bb.ymax, bb.zmin, bb.zmax


def _corner_top_xy() -> List[Tuple[float, float]]:
    hx, hy = P.base_w / 2.0, P.base_d / 2.0
    return [(hx, hy), (hx, -hy), (-hx, hy), (-hx, -hy)]


def _ring_point_xy(cx: float, cy: float) -> Tuple[float, float]:
    mag = math.hypot(cx, cy)
    if mag < 1e-6:
        return 0.0, 0.0
    s = P.ring_r / mag
    return cx * s, cy * s


def _strut_solid(p0: Tuple[float, float, float], p1: Tuple[float, float, float], sec: float) -> cq.Workplane:
    start = cq.Vector(*p0)
    end = cq.Vector(*p1)
    delta = end.sub(start)
    if delta.Length < 1e-3:
        return cq.Workplane("XY")
    path = cq.Wire.assembleEdges([cq.Edge.makeLine(start, end)])
    return cq.Workplane("XY").rect(sec, sec).sweep(path)


def build_base_shell() -> cq.Workplane:
    outer = cq.Workplane("XY").box(P.base_w, P.base_d, P.base_h, centered=(True, True, False))
    inner = (
        cq.Workplane("XY")
        .box(_inner_w(), _inner_d(), P.base_h - P.floor_label_t, centered=(True, True, False))
        .translate((0, 0, P.floor_label_t))
    )
    return outer.cut(inner)


def build_dividers() -> cq.Workplane:
    z0 = P.floor_label_t
    h = P.base_h - z0 - P.inner_margin
    iw, id_ = _inner_w(), _inner_d()
    x_div = (
        cq.Workplane("XY")
        .box(P.divider_t, id_ - 2 * P.inner_margin, h, centered=(True, True, False))
        .translate((0, 0, z0))
    )
    y_div = (
        cq.Workplane("XY")
        .box(iw - 2 * P.inner_margin, P.divider_t, h, centered=(True, True, False))
        .translate((0, 0, z0))
    )
    return x_div.union(y_div)


def _floor_pad(cx: float, cy: float) -> cq.Workplane:
    iw, id_ = _inner_w(), _inner_d()
    qw = (iw - P.divider_t) / 2.0 - P.inner_margin
    qd = (id_ - P.divider_t) / 2.0 - P.inner_margin
    return (
        cq.Workplane("XY")
        .box(qw, qd, P.floor_label_t, centered=(True, True, False))
        .translate((cx, cy, 0.5))
    )


def build_floor_labels() -> Dict[str, cq.Workplane]:
    ox, oy = _quarter_offset()
    return {
        "floor_label_usable": _floor_pad(-ox, oy),
        "floor_label_potential": _floor_pad(ox, oy),
        "floor_label_non_usable": _floor_pad(ox, -oy),
        "floor_label_quadrant_4": _floor_pad(-ox, -oy),
    }


def build_struts_frame() -> cq.Workplane:
    global STRUT_SEGMENTS
    STRUT_SEGMENTS = []
    z_bot = _z_base_top()
    z_top = _z_ring() + P.ring_h
    struts: cq.Workplane | None = None
    for cx, cy in _corner_top_xy():
        rx, ry = _ring_point_xy(cx, cy)
        p0 = (cx, cy, z_bot)
        p1 = (rx, ry, z_top)
        STRUT_SEGMENTS.append((p0, p1))
        seg = _strut_solid(p0, p1, P.strut_section)
        struts = seg if struts is None else struts.union(seg)

    z_ring = _z_ring()
    ring = (
        cq.Workplane("XY")
        .circle(P.ring_r + 8)
        .circle(P.ring_r - 6)
        .extrude(P.ring_h)
        .translate((0, 0, z_ring))
    )
  # Corner pads on base top
    pads: cq.Workplane | None = None
    pad_h = 6.0
    for cx, cy in _corner_top_xy():
        pad = (
            cq.Workplane("XY")
            .box(P.strut_section + 6, P.strut_section + 6, pad_h, centered=(True, True, False))
            .translate((cx, cy, z_bot))
        )
        pads = pad if pads is None else pads.union(pad)

    assert struts is not None and pads is not None
    return struts.union(ring).union(pads)


def build_dome() -> cq.Workplane:
    """Hemisphere (equator on ring plane), centred on base Z axis."""
    z_eq = _z_dome_equator()
    sphere = cq.Workplane("XY").sphere(P.dome_r).translate((0, 0, z_eq))
    below = cq.Workplane("XY").box(P.dome_r * 4, P.dome_r * 4, z_eq + 2, centered=(True, True, False))
    hem = sphere.cut(below)
    hole_h = P.dome_r + 20
    hole = (
        cq.Workplane("XY")
        .circle(P.top_opening_d / 2.0)
        .extrude(hole_h)
        .translate((0, 0, _z_dome_apex() - hole_h))
    )
    return hem.cut(hole)


def build_camera_pcb() -> cq.Workplane:
    z_mount = _z_dome_apex() - 4.0
    mount = (
        cq.Workplane("XY")
        .box(P.camera_plate, P.camera_plate, P.camera_t, centered=(True, True, False))
        .translate((0, 0, z_mount))
    )
    pcb = (
        cq.Workplane("XY")
        .box(P.pcb_w, P.pcb_d, 2.2, centered=(True, True, False))
        .translate((0, -6, z_mount + P.camera_t))
    )
    return mount.union(pcb)


def build_cable() -> cq.Workplane:
    cx, cy = _corner_top_xy()[1]  # back-right
    rx, ry = _ring_point_xy(cx, cy)
    z1 = _z_ring() + P.ring_h
    z2 = _z_base_top() + 30
    return cq.Workplane("XY").circle(P.cable_r).extrude(z2 - z1).translate((rx - 8, ry - 8, z1))


def _iris_blade(i: int, n: int, open_amt: float) -> cq.Workplane:
    z = _z_iris()
    r_o = P.iris_outer_d / 2.0
    r_i = 18.0
    span = math.pi / n * 0.85
    base_ang = (2 * math.pi * i) / n
    open_ang = open_amt * math.radians(28)
    ang = base_ang + open_ang
    return (
        cq.Workplane("XY")
        .moveTo(r_i * math.cos(ang), r_i * math.sin(ang))
        .lineTo(r_o * math.cos(ang - span / 2), r_o * math.sin(ang - span / 2))
        .lineTo(r_o * math.cos(ang + span / 2), r_o * math.sin(ang + span / 2))
        .close()
        .extrude(5)
        .translate((0, 0, z))
    )


def build_iris_parts() -> Dict[str, cq.Workplane]:
    parts: Dict[str, cq.Workplane] = {}
    n = P.iris_blade_count
    for i in range(n):
        parts[f"iris_blade_{i+1:02d}"] = _iris_blade(i, n, P.iris_open)
    parts["iris_ring"] = (
        cq.Workplane("XY")
        .circle(P.iris_outer_d / 2.0 + 3)
        .circle(P.iris_outer_d / 2.0 - 5)
        .extrude(4)
        .translate((0, 0, _z_iris() - 2))
    )
    return parts


def _rotor_offset_xy(angle_deg: float) -> Tuple[float, float]:
    """Chute tip offset from origin at given rotor angle (deg, CCW from +X)."""
    rad = math.radians(angle_deg)
    reach = P.funnel_bot_r + P.chute_len * 0.85
    return reach * math.cos(rad), reach * math.sin(rad)


def build_funnel() -> cq.Workplane:
    z_top = _z_rotor_pivot() + 10
    z_bot = z_top - P.funnel_h
    return (
        cq.Workplane("XY")
        .workplane(offset=z_bot)
        .circle(P.funnel_bot_r)
        .workplane(offset=P.funnel_h)
        .circle(P.funnel_top_r)
        .loft(combine=True)
    )


def build_chute() -> cq.Workplane:
    """Angled half-pipe along +X; rotor Z rotation aims at quadrant."""
    z = _z_rotor_pivot() - P.funnel_h * 0.55
    return (
        cq.Workplane("XY")
        .box(P.chute_len, P.chute_width, P.chute_width * 0.28, centered=(False, True, True))
        .translate((P.funnel_bot_r, 0, z))
    )


def build_pet_bottle() -> cq.Workplane:
    z = _z_iris() + 8
    body = cq.Workplane("XY").circle(P.bottle_r).extrude(P.bottle_h * 0.72).translate((0, 0, z))
    neck = (
        cq.Workplane("XY")
        .circle(P.bottle_r * 0.42)
        .extrude(P.bottle_h * 0.28)
        .translate((0, 0, z + P.bottle_h * 0.72))
    )
    return body.union(neck)


def part_builders() -> Dict[str, Callable[[], cq.Workplane]]:
    floors = build_floor_labels()
    iris = build_iris_parts()
    return {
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


def rotor_transform_parts(parts: Dict[str, cq.Workplane]) -> Dict[str, cq.Workplane]:
    """Apply rotor rotation to funnel/chute about Z at pivot."""
    out: Dict[str, cq.Workplane] = {}
    pivot_z = _z_rotor_pivot()
    for name, wp in parts.items():
        if name in ("funnel", "chute"):
            out[name] = wp.rotate((0, 0, pivot_z), (0, 0, 1), P.rotor_angle_deg)
        else:
            out[name] = wp
    return out


def make_visual_compound(parts: Dict[str, cq.Workplane], exploded_offset: float = 0.0) -> cq.Workplane:
    """TopoDS compound (no boolean union) for faithful orthographic views."""
    solids = []
    for name, wp in parts.items():
        shape = wp.val()
        if exploded_offset > 0 and name not in ("base_shell", "dividers") and not name.startswith("floor_label"):
            bb = shape.BoundingBox()
            cx = (bb.xmin + bb.xmax) / 2
            cy = (bb.ymin + bb.ymax) / 2
            mag = math.hypot(cx, cy) or 1.0
            dx = exploded_offset * cx / mag
            dy = exploded_offset * cy / mag
            shape = shape.translate((dx, dy, exploded_offset * 0.15))
        solids.append(shape)
    compound = cq.Compound.makeCompound(solids)
    return cq.Workplane().newObject([compound])


def run_assembly_sanity(parts: Dict[str, cq.Workplane]) -> None:
    """Fail closed if assembly constraints are violated."""
    tol = P.sanity_joint_tol_mm
    pad = P.sanity_envelope_xy_pad
    corner = math.hypot(P.base_w / 2, P.base_d / 2)
    hx = max(corner, P.dome_r + P.strut_section) + pad
    hy = hx
    z_max = _z_dome_apex() + 65.0
    errors: List[str] = []

    for name, wp in parts.items():
        xmin, xmax, ymin, ymax, zmin, zmax = _bbox(wp)
        if xmin < -hx or xmax > hx or ymin < -hy or ymax > hy:
            errors.append(f"{name}: XY bbox outside envelope ({xmin:.1f},{xmax:.1f},{ymin:.1f},{ymax:.1f})")
        if zmin < -tol or zmax > z_max:
            errors.append(f"{name}: Z bbox outside 0..{z_max:.1f} ({zmin:.1f},{zmax:.1f})")

    dome_bb = _bbox(parts["dome"])
    dome_cx = (dome_bb[0] + dome_bb[1]) / 2
    dome_cy = (dome_bb[2] + dome_bb[3]) / 2
    if abs(dome_cx) > P.sanity_dome_xy_tol_mm or abs(dome_cy) > P.sanity_dome_xy_tol_mm:
        errors.append(f"dome: centre XY ({dome_cx:.2f},{dome_cy:.2f}) not within {P.sanity_dome_xy_tol_mm} mm of origin")

    z_bot = _z_base_top()
    z_ring_top = _z_ring() + P.ring_h
    for i, (p0, p1) in enumerate(STRUT_SEGMENTS):
        for label, pt, target_z in (
            ("base", p0, z_bot),
            ("ring", p1, z_ring_top),
        ):
            if abs(pt[2] - target_z) > tol:
                errors.append(f"strut[{i}] {label} Z {pt[2]:.2f} vs {target_z:.2f}")
            if label == "base":
                hx_c, hy_c = P.base_w / 2, P.base_d / 2
                if abs(abs(pt[0]) - hx_c) > tol + 2 or abs(abs(pt[1]) - hy_c) > tol + 2:
                    errors.append(f"strut[{i}] base XY not on corner ({pt[0]:.1f},{pt[1]:.1f})")

    iw, id_ = _inner_w(), _inner_d()
    lim_x, lim_y = iw / 2 - P.inner_margin, id_ / 2 - P.inner_margin
    for name in ("dividers",) + tuple(build_floor_labels().keys()):
        xmin, xmax, ymin, ymax, _, _ = _bbox(parts[name])
        if max(abs(xmin), abs(xmax)) > lim_x + tol or max(abs(ymin), abs(ymax)) > lim_y + tol:
            errors.append(f"{name}: extends outside inner cavity")

    funnel_bb = _bbox(parts["funnel"])
    fcx = (funnel_bb[0] + funnel_bb[1]) / 2
    fcy = (funnel_bb[2] + funnel_bb[3]) / 2
    if math.hypot(fcx, fcy) > 8:
        errors.append(f"funnel: not centred on axis ({fcx:.1f},{fcy:.1f})")

    iris_bb = _bbox(parts["iris_ring"])
    icx = (iris_bb[0] + iris_bb[1]) / 2
    icy = (iris_bb[2] + iris_bb[3]) / 2
    if math.hypot(icx, icy) > 5:
        errors.append(f"iris_ring: XY centre ({icx:.1f},{icy:.1f}) off axis")

    total_h = dome_bb[5]
    if abs(total_h - P.overall_height_mm) > 15:
        errors.append(f"overall height {total_h:.1f} mm vs target {P.overall_height_mm:.1f} mm")

    report = {
        "status": "PASS" if not errors else "FAIL",
        "errors": errors,
        "dome_xy_center_mm": [round(dome_cx, 3), round(dome_cy, 3)],
        "overall_height_mm": round(total_h, 2),
        "height_source": HEIGHT_SOURCE,
        "strut_segments": len(STRUT_SEGMENTS),
    }
    out_path = Path(__file__).resolve().parent / "exports" / "assembly_sanity.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, indent=2))
    if errors:
        for e in errors:
            print(f"SANITY FAIL: {e}", file=sys.stderr)
        raise SystemExit(1)
    print("SANITY: PASS", file=sys.stderr)


def export_step_stl(parts: Dict[str, cq.Workplane], out_dir: Path) -> None:
    step_dir = out_dir / "step" / "parts"
    stl_dir = out_dir / "stl" / "parts"
    step_dir.mkdir(parents=True, exist_ok=True)
    stl_dir.mkdir(parents=True, exist_ok=True)

    assy = cq.Assembly()
    pivot_z = _z_rotor_pivot()
    for name, wp in sorted(parts.items()):
        loc = cq.Location()
        if name in ("funnel", "chute"):
            loc = cq.Location(cq.Vector(0, 0, 0), cq.Vector(0, 0, 1), P.rotor_angle_deg)
        assy.add(wp, name=name, loc=loc, color=cq.Color(*_hex_to_rgb_f(color_for_part(name))))
        exporters.export(wp, str(step_dir / f"{name}.step"))
        exporters.export(wp, str(stl_dir / f"{name}.stl"), tolerance=0.2, angularTolerance=0.2)
    assy.save(str(out_dir / "step" / "kuo_sigr_assembly.step"))


def export_svg_views(shape: cq.Workplane, svg_dir: Path, stem: str) -> Path:
    svg_dir.mkdir(parents=True, exist_ok=True)
    opts = {"width": 900, "height": 900, "marginLeft": 40, "marginTop": 40, "showAxes": False, "strokeWidth": 0.6}
    directions = {
        "front": (0, -1, 0),
        "side": (1, 0, 0),
        "top": (0, 0, 1),
        "iso": (1, -1, 1),
        "exploded_iso": (1, -1, 1),
    }
    path = svg_dir / f"view_{stem}.svg"
    exporters.export(shape.val(), str(path), opt={**opts, "projectionDir": directions[stem]})
    return path


def export_glb(parts: Dict[str, cq.Workplane], glb_path: Path) -> None:
    import trimesh

    scene = trimesh.Scene()
    pivot_z = _z_rotor_pivot()
    tmp = Path("/tmp")
    for name, wp in parts.items():
        stl_path = tmp / f"_kuo_{name}.stl"
        exporters.export(wp, str(stl_path), tolerance=0.25, angularTolerance=0.25)
        mesh = trimesh.load_mesh(stl_path)
        rgb = [int(c * 255) for c in _hex_to_rgb_f(color_for_part(name))] + [255]
        mesh.visual.vertex_colors = rgb
        transform = trimesh.transformations.identity_matrix()
        if name in ("funnel", "chute"):
            transform = trimesh.transformations.rotation_matrix(
                math.radians(P.rotor_angle_deg), [0, 0, 1], point=[0, 0, pivot_z]
            )
        scene.add_geometry(mesh, node_name=name, transform=transform)
        stl_path.unlink(missing_ok=True)
    glb_path.parent.mkdir(parents=True, exist_ok=True)
    scene.export(str(glb_path))


def write_params_json(out_dir: Path) -> None:
    d = {k: getattr(P, k) for k in P.__dataclass_fields__}
    d["height_source"] = HEIGHT_SOURCE
    d["_note"] = "overall_height_mm from pitch; other dims ASSUMPTION [PENDIENTE confirmar con KUO]"
    (out_dir / "params.snapshot.json").write_text(json.dumps(d, indent=2) + "\n", encoding="utf-8")


def svg_to_png(svg_path: Path, png_path: Path) -> None:
    import cairosvg

    png_path.parent.mkdir(parents=True, exist_ok=True)
    cairosvg.svg2png(url=str(svg_path), write_to=str(png_path), output_width=900, output_height=900)


def main() -> int:
    repo = Path(__file__).resolve().parents[2]
    out_dir = repo / "tools" / "kuo-sigr-cad" / "exports"
    review_svg = repo / "docs" / "datalab" / "kuo-sigr-rebuild" / "cad-review" / "svg"
    review_png = repo / "docs" / "datalab" / "kuo-sigr-rebuild" / "cad-review" / "png"
    out_dir.mkdir(parents=True, exist_ok=True)

    builders = part_builders()
    raw_parts: Dict[str, cq.Workplane] = {name: fn() for name, fn in builders.items()}
    parts = rotor_transform_parts(raw_parts)

    run_assembly_sanity(parts)

    write_params_json(out_dir)
    export_step_stl(raw_parts, out_dir)
    export_glb(parts, out_dir / "glb" / "kuo_sigr_assembly.glb")

    compound = make_visual_compound(parts)
    exploded = make_visual_compound(parts, exploded_offset=85.0)

    for stem in ("front", "side", "top", "iso"):
        export_svg_views(compound, review_svg, stem)
        svg_to_png(review_svg / f"view_{stem}.svg", review_png / f"view_{stem}.png")
    export_svg_views(exploded, review_svg, "exploded_iso")
    svg_to_png(review_svg / "view_exploded_iso.svg", review_png / "view_exploded_iso.png")

    manifest = {
        "parts": sorted(parts.keys()),
        "assembly_step": str(out_dir / "step" / "kuo_sigr_assembly.step"),
        "assembly_glb": str(out_dir / "glb" / "kuo_sigr_assembly.glb"),
        "assembly_sanity": str(out_dir / "assembly_sanity.json"),
        "review_png": [str(review_png / f"view_{v}.png") for v in ("front", "side", "top", "iso", "exploded_iso")],
        "height_source": HEIGHT_SOURCE,
    }
    (out_dir / "MANIFEST.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")

    print(f"Exported {len(parts)} parts → {out_dir}", file=sys.stderr)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())