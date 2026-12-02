#!/usr/bin/env node
/** Smooth flood polygons + tag UNESCO buildings + river corridor. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as turf from "@turf/turf";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const data = path.join(root, "data");

const floodIn = path.join(data, "mompox-flood-levels.geojson");
const buildingsIn = path.join(data, "mompox-buildings.geojson");
const unescoIn = path.resolve(
  root,
  "../../decks/datalab-free-twin/territories/mompox/data/unesco-centro-historico-742.geojson",
);

function smoothPoly(feature) {
  let f = feature;
  try {
    f = turf.buffer(f, 0.008, { units: "kilometers" });
    f = turf.buffer(f, -0.006, { units: "kilometers" });
    f = turf.simplify(f, { tolerance: 0.000008, highQuality: true });
  } catch {
    /* keep original */
  }
  return f;
}

function main() {
  const raw = JSON.parse(fs.readFileSync(floodIn, "utf8"));
  const byLevel = [...raw.features].sort((a, b) => a.properties.level - b.properties.level);
  const cum = {};
  let cumulative = null;
  for (const lv of [1, 2, 3]) {
    const feat = byLevel.find((f) => f.properties.level === lv);
    if (!feat) continue;
    const sm = smoothPoly(turf.feature(feat.geometry, { level: lv, kind: "flood" }));
    cumulative = cumulative ? turf.union(turf.featureCollection([cumulative, sm])) : sm;
    cum[lv] = cumulative;
  }
  const stepped = [];
  for (let step = 0.1; step <= 3.001; step += 0.1) {
    const level = Math.round(step * 10) / 10;
    const bucket = Math.min(3, Math.ceil(level - 0.0001));
    if (cum[bucket]) {
      stepped.push(
        turf.feature(cum[bucket].geometry, { level, kind: "flood", cumulative_m: bucket }),
      );
    }
  }
  stepped.push(turf.feature({ type: "Polygon", coordinates: [[]] }, { level: -99, kind: "flood" }));
  fs.writeFileSync(
    path.join(data, "mompox-flood-smooth.geojson"),
    JSON.stringify({ type: "FeatureCollection", features: stepped }),
  );

  const unesco = JSON.parse(fs.readFileSync(unescoIn, "utf8")).features[0];
  const unescoPoly = turf.polygon(unesco.geometry.coordinates);
  const buildings = JSON.parse(fs.readFileSync(buildingsIn, "utf8"));
  for (const f of buildings.features) {
    try {
      const c = turf.centroid(f);
      f.properties.heritage = turf.booleanPointInPolygon(c, unescoPoly);
    } catch {
      f.properties.heritage = false;
    }
    f.properties.kind = "building";
  }
  fs.writeFileSync(path.join(data, "mompox-buildings-tagged.geojson"), JSON.stringify(buildings));

  const riverLine = turf.lineString([
    [-74.4265, 9.2348],
    [-74.4218, 9.2375],
    [-74.4175, 9.2398],
    [-74.4138, 9.2425],
    [-74.4105, 9.246],
  ]);
  const river = turf.buffer(riverLine, 0.045, { units: "kilometers" });
  river.properties = { kind: "river" };
  fs.writeFileSync(
    path.join(data, "mompox-river.geojson"),
    JSON.stringify({ type: "FeatureCollection", features: [river] }),
  );
  console.log("wrote flood-smooth", stepped.length, "buildings", buildings.features.length);
}

main();