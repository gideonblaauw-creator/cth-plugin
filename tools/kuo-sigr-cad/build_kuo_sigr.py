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
LAST_SIDE_PROJ: Dict[str, float] = {}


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


def _z_funnel_top() -> float:
    return _z_iris() - 8.0


def _z_rotor_pivot() -> float:
    """Throat pivot: funnel outlet / chute inlet (below iris)."""
    return _z_funnel_top() - P.funnel_h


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


def _strut_solid(
    p0: Tuple[float, float, float],
    p1: Tuple[float, float, float],
    sec_x: float,
    sec_y: float | None = None,
) -> cq.Workplane:
    """Prismatic bar along the 3D segment p0→p1 (CadQuery XY sweep ignores 3D path elevation)."""
    sec_y = sec_x if sec_y is None else sec_y
    dx = p1[0] - p0[0]
    dy = p1[1] - p0[1]
    dz = p1[2] - p0[2]
    length = math.sqrt(dx * dx + dy * dy + dz * dz)
    if length < 1e-3:
        return cq.Workplane("XY")
    bar = cq.Workplane("XY").box(sec_x, sec_y, length, centered=(True, True, False))
    ux, uy, uz = dx / length, dy / length, dz / length
    z_hat = (0.0, 0.0, 1.0)
    cx = _cross(z_hat, (ux, uy, uz))
    cx_len = math.hypot(*cx)
    if cx_len < 1e-9:
        if uz < 0:
            bar = bar.rotate((0, 0, 0), (1, 0, 0), 180)
    else:
        cx = tuple(c / cx_len for c in cx)
        dot_zu = max(-1.0, min(1.0, z_hat[0] * ux + z_hat[1] * uy + z_hat[2] * uz))
        angle = math.degrees(math.acos(dot_zu))
        bar = bar.rotate((0, 0, 0), cx, angle)
    return bar.translate(p0)


def _shape_vertices(wp: cq.Workplane) -> List[Tuple[float, float, float]]:
    return [(v.Center().x, v.Center().y, v.Center().z) for v in wp.val().Vertices()]


def build_strut_bars_only() -> cq.Workplane:
    """Union of the four corner strut bars (no ring / pads)."""
    z_bot = _z_base_top()
    z_top = _z_ring()
    out: cq.Workplane | None = None
    for cx, cy in _corner_top_xy():
        rx, ry = _ring_point_xy(cx, cy)
        seg = _strut_solid((cx, cy, z_bot), (rx, ry, z_top), P.strut_section)
        out = seg if out is None else out.union(seg)
    assert out is not None
    return out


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
    z_top = _z_ring()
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
    z_top = _z_base_top() + 30
    z_bot = _z_ring() + P.ring_h
    return (
        cq.Workplane("XY")
        .workplane(offset=z_bot)
        .center(rx - 8, ry - 8)
        .circle(P.cable_r)
        .extrude(z_top - z_bot)
    )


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
    z_bot, z_top = _funnel_z_bounds()
    return (
        cq.Workplane("XY")
        .workplane(offset=z_bot)
        .circle(P.funnel_bot_r)
        .workplane(offset=z_top - z_bot)
        .circle(P.funnel_top_r)
        .loft(combine=True)
    )


def _funnel_z_bounds() -> Tuple[float, float]:
    return _z_rotor_pivot(), _z_funnel_top()


def build_chute() -> cq.Workplane:
    """Trough below funnel throat; pitched down along +X (rotor 90° slews toward +Y)."""
    z_throat, _ = _funnel_z_bounds()
    pitch = math.radians(P.chute_drop_deg)
    reach = P.chute_len
    # Pre-rotor −X so rotor +90° CCW slews discharge toward +Y (Potential quadrant).
    p0 = (0.0, 0.0, z_throat)
    p1 = (-reach * math.cos(pitch), 0.0, z_throat - reach * math.sin(pitch))
    depth = P.chute_width * 0.32
    return _strut_solid(p0, p1, depth, P.chute_width)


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
    dome_xlen = dome_bb[1] - dome_bb[0]
    dome_ylen = dome_bb[3] - dome_bb[2]
    dome_zlen = dome_bb[5] - dome_bb[4]
    if abs(dome_cx) > P.sanity_dome_xy_tol_mm or abs(dome_cy) > P.sanity_dome_xy_tol_mm:
        errors.append(f"dome: centre XY ({dome_cx:.2f},{dome_cy:.2f}) not within {P.sanity_dome_xy_tol_mm} mm of origin")

    z_bot = _z_base_top()
    z_ring = _z_ring()
    z_ring_top = z_ring + P.ring_h
    if dome_bb[4] < z_bot - tol:
        errors.append(f"dome: zmin {dome_bb[4]:.2f} below base top {z_bot:.2f}")
    if dome_bb[4] > z_ring_top + tol:
        errors.append(f"dome: gap above base — zmin {dome_bb[4]:.2f} vs base/ring stack up to {z_ring_top:.2f}")

    structural_zmax = max(_bbox(wp)[5] for name, wp in parts.items() if name != "pet_bottle")
    apex_stack_z = max(dome_bb[5], _bbox(parts["camera_pcb"])[5])
    if structural_zmax > apex_stack_z + tol:
        errors.append(
            f"dome/camera stack z {apex_stack_z:.2f} below structural zmax {structural_zmax:.2f}"
        )
    if abs(dome_bb[5] - _z_dome_apex()) > 8.0:
        errors.append(f"dome: bbox zmax {dome_bb[5]:.2f} vs expected apex {_z_dome_apex():.2f}")
    if dome_zlen >= min(dome_xlen, dome_ylen) - tol:
        errors.append(
            f"dome: bbox not wider than tall (XY {dome_xlen:.1f}×{dome_ylen:.1f} vs Z {dome_zlen:.1f}) — not a Z-up hemisphere?"
        )
    bars = build_strut_bars_only()
    bar_verts = _shape_vertices(bars)
    vz = [v[2] for v in bar_verts]
    sec = P.strut_section
    if min(vz) < z_bot - sec - tol:
        errors.append(f"strut solids: vertex zmin {min(vz):.2f} far below base top {z_bot:.2f}")
    if max(vz) < z_ring - tol:
        errors.append(f"strut solids: vertex zmax {max(vz):.2f} short of ring plane {z_ring:.2f}")
    if min(vz) > z_bot + sec + tol:
        errors.append(f"strut solids: vertex zmin {min(vz):.2f} above base top+thickness")
    if max(vz) > z_ring + sec + tol:
        errors.append(f"strut solids: vertex zmax {max(vz):.2f} above ring plane {z_ring:.2f}")
    hx_c, hy_c = P.base_w / 2.0, P.base_d / 2.0
    for i, (cx, cy) in enumerate(_corner_top_xy()):
        rx, ry = _ring_point_xy(cx, cy)
        seg_verts = _shape_vertices(_strut_solid((cx, cy, z_bot), (rx, ry, z_ring), P.strut_section))
        low = [v for v in seg_verts if v[2] <= z_bot + 12]
        high = [v for v in seg_verts if v[2] >= z_ring - 12]
        if not low or not high:
            errors.append(f"strut[{i}]: missing low/high vertices (z_bot/ring)")
            continue
        for v in low:
            if abs(v[0] - cx) > 14 or abs(v[1] - cy) > 14:
                errors.append(f"strut[{i}] low vertex ({v[0]:.1f},{v[1]:.1f}) not at corner ({cx},{cy})")
                break
        for v in high:
            if math.hypot(v[0] - rx, v[1] - ry) > 18:
                errors.append(f"strut[{i}] high vertex ({v[0]:.1f},{v[1]:.1f}) off ring ({rx:.1f},{ry:.1f})")
                break
    if len(STRUT_SEGMENTS) != 4:
        errors.append(f"strut segments: expected 4, got {len(STRUT_SEGMENTS)}")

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
    iris_zmid = (iris_bb[4] + iris_bb[5]) / 2
    if math.hypot(icx, icy) > 5:
        errors.append(f"iris_ring: XY centre ({icx:.1f},{icy:.1f}) off axis")
    if iris_zmid >= _z_dome_apex() - tol:
        errors.append(f"iris_ring: too high (z centre {iris_zmid:.1f})")
    rotor_z = _z_rotor_pivot()
    if rotor_z <= z_bot + tol:
        errors.append(f"rotor pivot Z {rotor_z:.2f} not above base top {z_bot:.2f}")
    if rotor_z >= iris_zmid - tol:
        errors.append(f"rotor pivot Z {rotor_z:.2f} not below iris (z {iris_zmid:.2f})")

    z_fn_bot, z_fn_top = _funnel_z_bounds()
    if funnel_bb[5] > iris_bb[4] + 5:
        errors.append(f"funnel top {funnel_bb[5]:.1f} above iris ring bottom {iris_bb[4]:.1f}")
    chute_bb = _bbox(parts["chute"])
    if chute_bb[5] > z_fn_bot + P.chute_width * 0.2 + tol:
        errors.append(f"chute top {chute_bb[5]:.1f} above funnel throat {z_fn_bot:.1f}")
    if chute_bb[3] < P.funnel_bot_r + 40:
        errors.append(f"chute ymax {chute_bb[3]:.1f} not over +Y target quadrant after rotor")
    if chute_bb[4] < z_bot - 25:
        errors.append(f"chute zmin {chute_bb[4]:.1f} far below base top {z_bot:.1f}")
    if chute_bb[5] > iris_bb[4] - 5:
        errors.append("chute intersects iris zone (should be below iris)")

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


def _normalize_vec(v: Tuple[float, float, float]) -> Tuple[float, float, float]:
    mag = math.sqrt(v[0] ** 2 + v[1] ** 2 + v[2] ** 2)
    if mag < 1e-12:
        return (0.0, 0.0, 1.0)
    return (v[0] / mag, v[1] / mag, v[2] / mag)


def _cross(a: Tuple[float, float, float], b: Tuple[float, float, float]) -> Tuple[float, float, float]:
    return (
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0],
    )


def _projection_axes(stem: str) -> Tuple[Tuple[float, float, float], Tuple[float, float, float]]:
    """Return (view_normal, x_in_plane) so global +Z is screen-up after SVG Y flip."""
    if stem == "front":
        return (0, -1, 0), (1, 0, 0)
    if stem == "side":
        return (-1, 0, 0), (0, -1, 0)
    if stem == "top":
        return (0, 0, -1), (1, 0, 0)
    if stem in ("iso", "exploded_iso"):
        n = _normalize_vec((1, -1, 1))
        z = (0.0, 0.0, 1.0)
        dot_zn = z[0] * n[0] + z[1] * n[1] + z[2] * n[2]
        vy = _normalize_vec((z[0] - dot_zn * n[0], z[1] - dot_zn * n[1], z[2] - dot_zn * n[2]))
        if math.hypot(*vy) < 1e-6:
            vx = (1.0, 0.0, 0.0)
        else:
            vx = _normalize_vec(_cross(vy, n))
        return n, vx
    raise KeyError(stem)


def _export_svg_z_up(shape: cq.Shape, path: Path, stem: str, opts: Dict[str, object]) -> Dict[str, float]:
    """HLR SVG export with explicit in-plane X axis so model Z reads vertical."""
    from cadquery.occ_impl.exporters.svg import getPaths
    from cadquery.occ_impl.shapes import Shape, Compound, TOLERANCE
    from OCP.BRepLib import BRepLib
    from OCP.HLRBRep import HLRBRep_Algo, HLRBRep_HLRToShape
    from OCP.HLRAlgo import HLRAlgo_Projector
    from OCP.gp import gp_Ax2, gp_Dir, gp_Pnt

    proj_n, proj_x = _projection_axes(stem)
    coordinate_system = gp_Ax2(gp_Pnt(), gp_Dir(*proj_n), gp_Dir(*proj_x))

    hlr = HLRBRep_Algo()
    hlr.Add(shape.wrapped)
    projector = HLRAlgo_Projector(coordinate_system)
    hlr.Projector(projector)
    hlr.Update()
    hlr.Hide()

    hlr_shapes = HLRBRep_HLRToShape(hlr)
    visible = []
    for attr in ("VCompound", "Rg1LineVCompound", "OutLineVCompound"):
        compound = getattr(hlr_shapes, attr)()
        if not compound.IsNull():
            visible.append(compound)
    hidden = []
    for attr in ("HCompound", "OutLineHCompound"):
        compound = getattr(hlr_shapes, attr)()
        if not compound.IsNull():
            hidden.append(compound)

    for el in visible:
        BRepLib.BuildCurves3d_s(el, TOLERANCE)
    for el in hidden:
        BRepLib.BuildCurves3d_s(el, TOLERANCE)

    visible = list(map(Shape, visible))
    hidden = list(map(Shape, hidden))
    (hidden_paths, visible_paths) = getPaths(visible, hidden)

    bb = Compound.makeCompound(hidden + visible).BoundingBox()
    width = float(opts["width"])
    height = float(opts["height"])
    margin_left = float(opts["marginLeft"])
    margin_top = float(opts["marginTop"])
    bb_scale = 0.75
    unit_scale = min(width / bb.xlen * bb_scale, height / bb.ylen * bb_scale)
    stroke_width = float(opts.get("strokeWidth", 0.6))
    if stroke_width <= 0:
        stroke_width = 1.0 / unit_scale

    x_translate = (0 - bb.xmin) + margin_left / unit_scale
    y_translate = (0 - bb.ymax) - margin_top / unit_scale

    hidden_content = ""
    if opts.get("showHidden", True):
        for p in hidden_paths:
            hidden_content += f'\t\t\t<path d="{p}" />\n'
    visible_content = ""
    for p in visible_paths:
        visible_content += f'\t\t\t<path d="{p}" />\n'

    stroke_color = opts.get("strokeColor", (0, 0, 0))
    hidden_color = opts.get("hiddenColor", (160, 160, 160))
    svg = (
        '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n'
        '<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}">\n'
        '  <g transform="scale({us}, -{us}) translate({xt},{yt})" stroke-width="{sw}" fill="none">\n'
        '    <g stroke="rgb({hc})" fill="none" stroke-dasharray="{sw},{sw}">\n{hid}\n    </g>\n'
        '    <g stroke="rgb({sc})" fill="none">\n{vis}\n    </g>\n'
        "  </g>\n"
        "</svg>\n"
    ).format(
        w=width,
        h=height,
        us=unit_scale,
        xt=x_translate,
        yt=y_translate,
        sw=stroke_width,
        hc=",".join(str(int(c)) for c in hidden_color),
        sc=",".join(str(int(c)) for c in stroke_color),
        hid=hidden_content,
        vis=visible_content,
    )
    path.write_text(svg, encoding="utf-8")
    return {
        "unit_scale": unit_scale,
        "x_translate": x_translate,
        "y_translate": y_translate,
        "width": width,
        "height": height,
    }


def _side_model_to_svg_xy(x: float, y: float, z: float) -> Tuple[float, float]:
    """Match side-view HLR axes: svg_x = −world_y, svg_y = world_z."""
    return (-y, z)


def _svg_to_png_row(svg_y: float, meta: Dict[str, float]) -> int:
    us = meta["unit_scale"]
    yt = meta["y_translate"]
    return int(round(-us * (svg_y + yt)))


def assert_side_strut_band_pixels(png_path: Path, meta: Dict[str, float]) -> None:
    """Fail if the base-top→ring band lacks visible strut strokes (side view)."""
    from PIL import Image

    im = Image.open(png_path).convert("L")
    w, h = im.size
    z_lo = _z_base_top() + 12.0
    z_hi = _z_ring() - 12.0
    _, sy_lo = _side_model_to_svg_xy(0, 0, z_lo)
    _, sy_hi = _side_model_to_svg_xy(0, 0, z_hi)
    row_a = _svg_to_png_row(sy_lo, meta)
    row_b = _svg_to_png_row(sy_hi, meta)
    r0, r1 = sorted((max(0, row_a), min(h - 1, row_b)))
    if r1 <= r0:
        raise SystemExit(f"SIDE PIXEL GATE: invalid band rows {r0}..{r1}")

    px = im.load()
    cx, cy = _corner_top_xy()[1]
    rx, ry = _ring_point_xy(cx, cy)
    cable_svg_x, _ = _side_model_to_svg_xy(rx - 8, ry, _z_ring())
    us = meta["unit_scale"]
    cable_px = int(round(us * (cable_svg_x + meta["x_translate"])))
    cable_bin = cable_px // 10

    bins: Dict[int, int] = {}
    for row in range(r0, r1 + 1):
        for col in range(w):
            if px[col, row] < 200:
                b = col // 10
                bins[b] = bins.get(b, 0) + 1

    strut_bins = {b: c for b, c in bins.items() if c >= 6 and b != cable_bin}
  # Allow cable neighbour bins to merge — drop bins within 2 of cable if only thin
    strut_bins = {b: c for b, c in strut_bins.items() if abs(b - cable_bin) > 2 or c > 40}

    if len(strut_bins) < 2:
        raise SystemExit(
            f"SIDE PIXEL GATE: need >=2 strut x-bins in Z band {z_lo:.0f}..{z_hi:.0f}; "
            f"got {len(strut_bins)} (bins={sorted(strut_bins.keys())}, cable_bin={cable_bin})"
        )


def export_svg_views(shape: cq.Workplane, svg_dir: Path, stem: str) -> Path:
    svg_dir.mkdir(parents=True, exist_ok=True)
    opts: Dict[str, object] = {
        "width": 900,
        "height": 900,
        "marginLeft": 40,
        "marginTop": 40,
        "showAxes": False,
        "strokeWidth": 0.6,
        "showHidden": True,
    }
    path = svg_dir / f"view_{stem}.svg"
    meta = _export_svg_z_up(shape.val(), path, stem, opts)
    if stem == "side":
        global LAST_SIDE_PROJ
        LAST_SIDE_PROJ = meta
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
    assert_side_strut_band_pixels(review_png / "view_side.png", LAST_SIDE_PROJ)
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