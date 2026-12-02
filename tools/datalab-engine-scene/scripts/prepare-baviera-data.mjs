#!/usr/bin/env node
/** Baviera site footprint + synthetic plume point cloud (no fake buildings). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as turf from "@turf/turf";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = path.join(path.dirname(__dirname), "data");
const SRC = { lat: 4.74935, lng: -74.05215 };
const WIND = 315;

const OVERPASS_BBOX = [4.741, -74.06, 4.757, -74.044];
const MIRRORS = [
  "https://overpass.kumi.systems/api/interpreter",
  "https://overpass.private.coffee/api/interpreter",
  "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
];

function windUnit(deg) {
  const r = (deg * Math.PI) / 180;
  return { x: Math.sin(r), y: Math.cos(r) };
}

function plumePoints() {
  const w = windUnit(WIND);
  const pts = [];
  const perp = { x: -w.y, y: w.x };
  for (let dist = 20; dist <= 900; dist += 15) {
    const width = Math.min(300, 20 + (dist / 900) * 280);
    const nAcross = Math.max(3, Math.round(width / 12));
    const core = dist < 150;
    for (let j = -nAcross; j <= nAcross; j++) {
      const off = (j / nAcross) * width;
      const lng = SRC.lng + (w.x * dist + perp.x * off) * 0.000009;
      const lat = SRC.lat + (w.y * dist + perp.y * off) * 0.000009;
      const edge = Math.abs(j) / nAcross;
      const weight = core
        ? 1 - edge * 0.35
        : (1 - edge) * Math.exp(-Math.pow((dist - 150) / 420, 2)) * 0.85;
      if (weight < 0.05) continue;
      pts.push({
        type: "Feature",
        properties: { weight, core: core ? 1 : 0, dist_m: dist },
        geometry: { type: "Point", coordinates: [lng, lat] },
      });
    }
  }
  return { type: "FeatureCollection", features: pts };
}

function siteFootprint() {
  const poly = turf.buffer(turf.point([SRC.lng, SRC.lat]), 0.055, { units: "kilometers" });
  poly.properties = { kind: "baviera", name: "Parque Baviera" };
  return { type: "FeatureCollection", features: [poly] };
}

function osmWayToPoly(coords, tags) {
  if (!coords?.length) return null;
  const ring = coords.map((n) => [n.lon, n.lat]);
  if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) {
    ring.push(ring[0]);
  }
  const h = Number(tags?.height || tags?.["building:levels"] || 10) * 3 || 12;
  return {
    type: "Feature",
    properties: {
      kind: "building",
      height_m: Math.min(45, Math.max(6, h)),
      baviera: false,
    },
    geometry: { type: "Polygon", coordinates: [ring] },
  };
}

async function fetchOverpassBuildings() {
  const q = `[out:json][timeout:45];(way["building"](${OVERPASS_BBOX.join(",")}););out geom;`;
  for (const url of MIRRORS) {
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), 50000);
      const r = await fetch(url, {
        method: "POST",
        body: q,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: ac.signal,
      });
      clearTimeout(t);
      if (!r.ok) continue;
      const js = await r.json();
      const features = [];
      for (const el of js.elements || []) {
        if (el.type !== "way" || !el.geometry) continue;
        const f = osmWayToPoly(el.geometry, el.tags);
        if (f) features.push(f);
      }
      if (features.length > 5) {
        console.log("overpass buildings", url, features.length);
        return { type: "FeatureCollection", features };
      }
    } catch (e) {
      console.warn("overpass fail", url, e.message || e);
    }
  }
  return { type: "FeatureCollection", features: [] };
}

const site = siteFootprint();
fs.writeFileSync(path.join(data, "baviera-plume-points.geojson"), JSON.stringify(plumePoints()));
fs.writeFileSync(path.join(data, "baviera-site.geojson"), JSON.stringify(site));

const buildings = await fetchOverpassBuildings();
const sitePoly = turf.polygon(site.features[0].geometry.coordinates);
for (const f of buildings.features) {
  try {
    const c = turf.centroid(f);
    f.properties.baviera = turf.booleanPointInPolygon(c, sitePoly);
  } catch {
    f.properties.baviera = false;
  }
}
fs.writeFileSync(path.join(data, "baviera-buildings.geojson"), JSON.stringify(buildings));
fs.writeFileSync(
  path.join(data, "baviera-buildings-audit.json"),
  JSON.stringify({
    source: buildings.features.length ? "overpass" : "none",
    count: buildings.features.length,
    note: buildings.features.length ? "OSM footprints" : "Overpass unavailable — render OSM raster only",
  }),
);
console.log("baviera data ready", SRC, "buildings", buildings.features.length);