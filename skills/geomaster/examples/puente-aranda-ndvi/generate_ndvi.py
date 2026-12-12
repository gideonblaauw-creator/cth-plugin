#!/usr/bin/env python3
"""Open-data proof: Sentinel-2 L2A NDVI over Puente Aranda (SIGRA), Bogotá via Earth Search."""

from __future__ import annotations

import importlib.metadata
import json
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import rasterio
from pystac_client import Client
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds

# WGS84 bbox: west, south, east, north
BBOX_WGS84 = (-74.135, 4.600, -74.095, 4.640)
REFLECTANCE_SCALE = 0.0001
STAC_URL = "https://earth-search.aws.element84.com/v1"
COLLECTION = "sentinel-2-l2a"
OUT_DIR = Path(__file__).resolve().parent


def version(pkg: str) -> str:
    try:
        return importlib.metadata.version(pkg)
    except importlib.metadata.PackageNotFoundError:
        return "unknown"


def load_band_href(item, band_key: str) -> str:
    asset = item.assets.get(band_key) or item.assets.get(band_key.lower())
    if asset is None:
        raise KeyError(f"Missing asset {band_key} on {item.id}")
    return asset.href


def read_bbox_window(href: str, bbox_wgs84: tuple[float, float, float, float]) -> tuple[np.ndarray, dict]:
    with rasterio.open(href) as src:
        dst_crs = src.crs
        if dst_crs is None:
            raise RuntimeError(f"No CRS on {href}")
        bounds_native = transform_bounds("EPSG:4326", dst_crs, *bbox_wgs84)
        window = from_bounds(*bounds_native, transform=src.transform)
        window = window.intersection(rasterio.windows.Window(0, 0, src.width, src.height))
        data = src.read(1, window=window).astype("float32")
        meta = {
            "crs": dst_crs.to_string(),
            "transform": list(src.window_transform(window))[:6],
            "width": int(window.width),
            "height": int(window.height),
        }
    return data, meta


def main() -> int:
    end = datetime.now(timezone.utc)
    start = end - timedelta(days=365)
    catalog = Client.open(STAC_URL)
    search = catalog.search(
        collections=[COLLECTION],
        bbox=list(BBOX_WGS84),
        datetime=f"{start.date().isoformat()}/{end.date().isoformat()}",
        max_items=100,
    )
    items = list(search.items())
    if not items:
        print("No scenes in bbox for the last 12 months.", file=sys.stderr)
        return 1
    items.sort(key=lambda it: float(it.properties.get("eo:cloud_cover", 999)))
    item = items[0]
    cloud = float(item.properties.get("eo:cloud_cover", -1))
    acquired = item.properties.get("datetime", "")
    year = acquired[:4] if acquired else "unknown"

    red_key = "red" if "red" in item.assets else "B04"
    nir_key = "nir" if "nir" in item.assets else "B08"
    red_href = load_band_href(item, red_key)
    nir_href = load_band_href(item, nir_key)
    bands_used = {"red": red_key, "nir": nir_key}

    red, red_meta = read_bbox_window(red_href, BBOX_WGS84)
    nir, nir_meta = read_bbox_window(nir_href, BBOX_WGS84)
    red_rf = red * REFLECTANCE_SCALE
    nir_rf = nir * REFLECTANCE_SCALE
    denom = nir_rf + red_rf
    with np.errstate(divide="ignore", invalid="ignore"):
        ndvi = np.where(denom > 0, (nir_rf - red_rf) / denom, np.nan)

    fig, ax = plt.subplots(figsize=(7, 5.5), dpi=100)
    im = ax.imshow(ndvi, cmap="RdYlGn", vmin=-0.2, vmax=0.9, interpolation="nearest")
    ax.set_title("NDVI — Puente Aranda (SIGRA), Bogotá")
    ax.set_xlabel("Column (pixels)")
    ax.set_ylabel("Row (pixels)")
    cbar = fig.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    cbar.set_label("NDVI")
    source = f"Contains modified Copernicus Sentinel-2 data {year}, via Earth Search (Element84)"
    fig.text(0.5, 0.02, source, ha="center", fontsize=8, wrap=True)
    fig.tight_layout(rect=[0, 0.05, 1, 1])
    png_path = OUT_DIR / "ndvi.png"
    fig.savefig(png_path, bbox_inches="tight")
    plt.close(fig)

    provenance = {
        "stac_catalog": STAC_URL,
        "stac_collection": COLLECTION,
        "stac_item_id": item.id,
        "acquisition_datetime": acquired,
        "eo_cloud_cover_percent": cloud,
        "bbox_wgs84": {
            "west": BBOX_WGS84[0],
            "south": BBOX_WGS84[1],
            "east": BBOX_WGS84[2],
            "north": BBOX_WGS84[3],
        },
        "bands": bands_used,
        "crs": red_meta["crs"],
        "window_transform": red_meta["transform"],
        "window_size_pixels": [red_meta["width"], red_meta["height"]],
        "reflectance_scale": REFLECTANCE_SCALE,
        "script": str(Path(__file__).name),
        "package_versions": {
            "pystac-client": version("pystac-client"),
            "rasterio": version("rasterio"),
            "numpy": version("numpy"),
            "matplotlib": version("matplotlib"),
        },
        "data_attribution": source,
    }
    (OUT_DIR / "provenance.json").write_text(json.dumps(provenance, indent=2), encoding="utf-8")
    print(f"Wrote {png_path} ({png_path.stat().st_size} bytes)")
    print(f"Item: {item.id} cloud={cloud}%")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())