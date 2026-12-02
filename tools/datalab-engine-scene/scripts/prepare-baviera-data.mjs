#!/usr/bin/env node
/** Baviera site footprint, OSM-style buildings, synthetic plume point cloud. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as turf from "@turf/turf";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = path.join(path.dirname(__dirname), "data");
const SRC = { lat: 4.74935, lng: -74.05215 };
const WIND = 315;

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
      const lng = SRC.lng + ((w.x * dist + perp.x * off) * 0.000009);
      const lat = SRC.lat + ((w.y * dist + perp.y * off) * 0.000009);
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

function sampleBuildings() {
  const features = [];
  const rng = (i) => ((i * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 220; i++) {
    const dx = (rng(i) - 0.5) * 0.012;
    const dy = (rng(i + 7) - 0.5) * 0.009;
    const lng = SRC.lng + dx;
    const lat = SRC.lat + dy;
    const w = 0.000028 + rng(i + 3) * 0.00004;
    const h = 0.00003 + rng(i + 5) * 0.00005;
    const ring = [
      [lng, lat],
      [lng + w, lat],
      [lng + w, lat + h],
      [lng, lat + h],
      [lng, lat],
    ];
    const dist = Math.hypot(dx * 1e5, dy * 1e5);
    features.push({
      type: "Feature",
      properties: {
        kind: "building",
        height_m: 8 + rng(i + 11) * 35,
        baviera: dist < 35,
      },
      geometry: { type: "Polygon", coordinates: [ring] },
    });
  }
  return { type: "FeatureCollection", features };
}

fs.mkdirSync(data, { recursive: true });
fs.writeFileSync(path.join(data, "baviera-plume-points.geojson"), JSON.stringify(plumePoints()));
fs.writeFileSync(path.join(data, "baviera-site.geojson"), JSON.stringify(siteFootprint()));
fs.writeFileSync(path.join(data, "baviera-buildings.geojson"), JSON.stringify(sampleBuildings()));
console.log("baviera data ready", SRC);