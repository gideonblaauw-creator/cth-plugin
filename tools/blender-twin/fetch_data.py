#!/usr/bin/env python3
"""Fetch Mompox twin inputs: Overpass OSM (preferred) + Datalab reuse fallback."""
from __future__ import annotations

import json
import math
import os
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

ORIGIN_LAT = 9.241486
ORIGIN_LON = -74.425155
DATA_DIR = Path(__file__).resolve().parent / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

BBOX = (9.228, -74.438, 9.255, -74.412)  # south, west, north, east

OVERPASS_BUILDINGS = """
[out:json][timeout:90];
(
  way["building"]({s},{w},{n},{e});
  relation["building"]({s},{w},{n},{e});
);
out body;
>;
out skel qt;
""".format(s=BBOX[0], w=BBOX[1], n=BBOX[2], e=BBOX[3])

OVERPASS_WATER = """
[out:json][timeout:90];
(
  way["waterway"]({s},{w},{n},{e});
  way["natural"="water"]({s},{w},{n},{e});
  way["man_made"="dyke"]({s},{w},{n},{e});
);
out geom;
""".format(s=BBOX[0], w=BBOX[1], n=BBOX[2], e=BBOX[3])

DATALAB_BASE = "https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/data/mompox-site/"


def lonlat_to_local(lon: float, lat: float) -> tuple[float, float]:
    lat0 = math.radians(ORIGIN_LAT)
    x = (lon - ORIGIN_LON) * math.cos(lat0) * 111_320.0
    y = (lat - ORIGIN_LAT) * 110_540.0
    return x, y


def post_overpass(query: str, label: str) -> dict | None:
    if os.environ.get("CTH_SKIP_OVERPASS") == "1":
        return None
    endpoints = (
        "https://overpass.kumi.systems/api/interpreter",
        "https://overpass-api.de/api/interpreter",
    )
    body = urllib.parse.urlencode({"data": query}).encode("utf-8")
    for url in endpoints:
        try:
            req = urllib.request.Request(
                url,
                data=body,
                headers={"Content-Type": "application/x-www-form-urlencoded", "User-Agent": "cth-blender-twin-pilot/1.0"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=120) as resp:
                raw = resp.read()
            if raw[:1] != b"{":
                print(f"[{label}] {url}: non-JSON ({raw[:80]!r})", file=sys.stderr)
                continue
            return json.loads(raw.decode("utf-8"))
        except (urllib.error.URLError, json.JSONDecodeError, TimeoutError) as exc:
            print(f"[{label}] {url}: {exc}", file=sys.stderr)
    return None


def download_url(url: str, dest: Path) -> None:
    req = urllib.request.Request(url, headers={"User-Agent": "cth-blender-twin-pilot/1.0"})
    with urllib.request.urlopen(req, timeout=120) as resp:
        dest.write_bytes(resp.read())


def osm_height(tags: dict) -> float:
    if "height" in tags:
        try:
            return float(str(tags["height"]).split()[0].replace(",", "."))
        except ValueError:
            pass
    if "building:levels" in tags:
        try:
            return float(tags["building:levels"]) * 3.0
        except ValueError:
            pass
    return 6.0


def nodes_index(elements: list) -> dict[int, tuple[float, float]]:
    idx: dict[int, tuple[float, float]] = {}
    for el in elements:
        if el.get("type") == "node" and "lat" in el and "lon" in el:
            idx[el["id"]] = lonlat_to_local(el["lon"], el["lat"])
    return idx


def way_to_ring(way: dict, nodes: dict[int, tuple[float, float]]) -> list[list[float]] | None:
    coords = []
    for nid in way.get("nodes", []):
        if nid not in nodes:
            return None
        x, y = nodes[nid]
        coords.append([x, y])
    if len(coords) < 3:
        return None
    if coords[0] != coords[-1]:
        coords.append(coords[0])
    return coords


def overpass_to_buildings_fc(data: dict) -> dict:
    elements = data.get("elements", [])
    nodes = nodes_index(elements)
    features = []
    for el in elements:
        if el.get("type") != "way" or "building" not in el.get("tags", {}):
            continue
        ring = way_to_ring(el, nodes)
        if not ring:
            continue
        features.append(
            {
                "type": "Feature",
                "properties": {
                    "height_m": osm_height(el.get("tags", {})),
                    "source": "overpass-osm",
                },
                "geometry": {"type": "Polygon", "coordinates": [ring]},
            }
        )
    return {"type": "FeatureCollection", "features": features}


def overpass_to_lines_fc(data: dict) -> dict:
    features = []
    for el in data.get("elements", []):
        if el.get("type") != "way":
            continue
        geom = el.get("geometry")
        if not geom:
            continue
        line = [[lonlat_to_local(p["lon"], p["lat"])[0], lonlat_to_local(p["lon"], p["lat"])[1]] for p in geom]
        if len(line) < 2:
            continue
        tags = el.get("tags", {})
        features.append(
            {
                "type": "Feature",
                "properties": {"kind": tags.get("waterway") or tags.get("natural") or tags.get("man_made", "line"), "tags": tags},
                "geometry": {"type": "LineString", "coordinates": line},
            }
        )
    return {"type": "FeatureCollection", "features": features}


def datalab_buildings_to_local(fc: dict) -> dict:
    out = {"type": "FeatureCollection", "features": []}
    for feat in fc.get("features", []):
        geom = feat.get("geometry", {})
        if geom.get("type") != "Polygon":
            continue
        rings = []
        for ring in geom.get("coordinates", []):
            rings.append([[lonlat_to_local(lon, lat)[0], lonlat_to_local(lon, lat)[1]] for lon, lat in ring])
        props = dict(feat.get("properties", {}))
        props["source"] = "datalab-mompox-site-buildings.geojson"
        out["features"].append({"type": "Feature", "properties": props, "geometry": {"type": "Polygon", "coordinates": rings}})
    return out


def main() -> int:
    meta = {"origin_lat": ORIGIN_LAT, "origin_lon": ORIGIN_LON, "bbox": BBOX, "sources": []}

    buildings_path = DATA_DIR / "buildings_local.geojson"
    water_path = DATA_DIR / "waterways_local.geojson"
    flood_path = DATA_DIR / "flood_level2_local.geojson"

    osm = post_overpass(OVERPASS_BUILDINGS, "buildings")
    if osm and osm.get("elements"):
        fc = overpass_to_buildings_fc(osm)
        meta["sources"].append("OpenStreetMap via Overpass API (buildings)")
        print(f"Overpass buildings: {len(fc['features'])} features")
    else:
        dl = DATA_DIR / "datalab_buildings.geojson"
        download_url(DATALAB_BASE + "buildings.geojson", dl)
        with dl.open() as f:
            raw = json.load(f)
        fc = datalab_buildings_to_local(raw)
        meta["sources"].append(
            "CTH Datalab mompox-site/buildings.geojson (OSM footprints extruded; Overpass unavailable this run)"
        )
        print(f"Datalab buildings fallback: {len(fc['features'])} features")

    buildings_path.write_text(json.dumps(fc), encoding="utf-8")

    water = post_overpass(OVERPASS_WATER, "water")
    if water and water.get("elements"):
        wfc = overpass_to_lines_fc(water)
        meta["sources"].append("OpenStreetMap via Overpass API (waterway / water / dyke)")
        print(f"Overpass water lines: {len(wfc['features'])}")
    else:
        # River polyline from Datalab flood +2 m outline (illustrative inundation from open twin data)
        dl_flood = DATA_DIR / "datalab_flood-levels.geojson"
        download_url(DATALAB_BASE + "flood-levels.geojson", dl_flood)
        with dl_flood.open() as f:
            flood_raw = json.load(f)
        level2 = next((f for f in flood_raw.get("features", []) if f.get("properties", {}).get("level") == 2), None)
        wfc = {"type": "FeatureCollection", "features": []}
        if level2:
            ring = level2["geometry"]["coordinates"][0]
            local_ring = [[lonlat_to_local(lon, lat)[0], lonlat_to_local(lon, lat)[1]] for lon, lat in ring]
            wfc["features"].append(
                {
                    "type": "Feature",
                    "properties": {"kind": "flood-outline-proxy-river", "source": "datalab-flood-level-2"},
                    "geometry": {"type": "LineString", "coordinates": local_ring},
                }
            )
        meta["sources"].append("CTH Datalab flood-levels.geojson level +2 (river proxy; Overpass unavailable)")
        print(f"Water fallback lines: {len(wfc['features'])}")

    water_path.write_text(json.dumps(wfc), encoding="utf-8")

    dl_flood = DATA_DIR / "datalab_flood-levels.geojson"
    if not dl_flood.exists():
        download_url(DATALAB_BASE + "flood-levels.geojson", dl_flood)
    with dl_flood.open() as f:
        flood_raw = json.load(f)
    level2 = next((f for f in flood_raw.get("features", []) if f.get("properties", {}).get("level") == 2), None)
    if level2:
        ring = level2["geometry"]["coordinates"][0]
        local = {
            "type": "Feature",
            "properties": {"level": 2, "kind": "flood"},
            "geometry": {
                "type": "Polygon",
                "coordinates": [[[lonlat_to_local(lon, lat)[0], lonlat_to_local(lon, lat)[1]] for lon, lat in ring]],
            },
        }
        flood_path.write_text(json.dumps({"type": "FeatureCollection", "features": [local]}), encoding="utf-8")
        meta["sources"].append("CTH Datalab flood-levels.geojson (+2 m scenario polygon)")

    meta_path = DATA_DIR / "fetch_meta.json"
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"Wrote {buildings_path.name}, {water_path.name}, {flood_path.name}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())