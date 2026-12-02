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
  const buildings = JSON.parse(fs.readFileSync(buildingsIn, "utf8"));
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
  const floodedBuildings = buildings.features.filter((b) => b.properties?.flood_affected);

  /** Water geometry = buffered flood_affected footprints inside illustrative levels (not the raw strip polygon). */
  const clippedCum = {};
  for (const lv of [1, 2, 3]) {
    if (!cum[lv]) continue;
    const parts = [];
    for (const b of floodedBuildings) {
      try {
        const c = turf.centroid(b);
        if (!turf.booleanPointInPolygon(c, cum[lv])) continue;
        parts.push(
          turf.feature(b.geometry, { level: lv, kind: "flood", footprint: true }),
        );
      } catch {
        /* skip */
      }
    }
    if (!parts.length) continue;
    try {
      clippedCum[lv] = turf.union(turf.featureCollection(parts));
    } catch {
      clippedCum[lv] = parts[0];
    }
  }

  const stepped = [];
  for (let step = 0.1; step <= 3.001; step += 0.1) {
    const level = Math.round(step * 10) / 10;
    const bucket = Math.min(3, Math.ceil(level - 0.0001));
    if (clippedCum[bucket]) {
      stepped.push(
        turf.feature(clippedCum[bucket].geometry, {
          level,
          kind: "flood",
          cumulative_m: bucket,
        }),
      );
    }
  }
  fs.writeFileSync(
    path.join(data, "mompox-flood-smooth.geojson"),
    JSON.stringify({ type: "FeatureCollection", features: stepped }),
  );

  const unesco = JSON.parse(fs.readFileSync(unescoIn, "utf8")).features[0];
  const unescoPoly = turf.polygon(unesco.geometry.coordinates);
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

  // River channel comes from OSM raster tiles — do not buffer a centreline (creates the bogus km-wide band).
  const rawAudit = raw.features.map((f, i) => ({
    index: i,
    level: f.properties?.level,
    bbox: turf.bbox(f).map((x) => +x.toFixed(5)),
  }));

  for (const row of rawAudit) {
    console.log(`flood raw level ${row.level} id:${row.index} bbox`, row.bbox);
  }

  fs.writeFileSync(
    path.join(data, "mompox-flood-audit.json"),
    JSON.stringify(
      {
        dropped: [
          "mompox-river.geojson (centreline buffer strip)",
          "flood level -99 empty ring (MapLibre fullscreen triangulation)",
          "river reach buffer in clip mask (km-wide band along centreline)",
        ],
        clip_mask: "flood_affected building footprints inside illustrative level hull (strip polygons not drawn)",
        flooded_building_count: floodedBuildings.length,
        raw_flood_features: rawAudit,
        smooth_step_features: stepped.length,
      },
      null,
      2,
    ),
  );

  console.log("wrote flood-smooth", stepped.length, "buildings", buildings.features.length);
}

main();