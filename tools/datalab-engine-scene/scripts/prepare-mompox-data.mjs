#!/usr/bin/env node
/** DEM Terrarium flood levels + UNESCO-tagged buildings for Mompox v2. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as turf from "@turf/turf";
import { buildDemFloodLevels } from "./lib/terrarium-flood.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const data = path.join(root, "data");

const buildingsIn = path.join(data, "mompox-buildings.geojson");
const unescoIn = path.resolve(
  root,
  "../../decks/datalab-free-twin/territories/mompox/data/unesco-centro-historico-742.geojson",
);

/** Historic centre + Brazo de Mompox (minLng, minLat, maxLng, maxLat). */
const FLOOD_BBOX = [-74.428, 9.236, -74.418, 9.244];

async function main() {
  console.log("terrarium dem flood", FLOOD_BBOX);
  const buildings = JSON.parse(fs.readFileSync(buildingsIn, "utf8"));
  const extraSeeds = buildings.features
    .filter((b) => b.properties?.flood_affected)
    .map((b) => turf.centroid(b).geometry.coordinates);
  const { features, audit } = await buildDemFloodLevels(FLOOD_BBOX, {
    z: 15,
    illustrativeScale: 2.75,
    extraSeeds,
  });

  const valid = features
    .filter((f) => {
      const g = f.geometry;
      if (!g) return false;
      if (g.type === "Polygon") return g.coordinates?.[0]?.length > 3;
      if (g.type === "MultiPolygon") {
        return g.coordinates.some((poly) => poly[0]?.length > 3);
      }
      return false;
    })
    .flatMap((f) => {
      try {
        const u = turf.unkinkPolygon(f);
        return u.features.map((x) => ({
          ...x,
          properties: { ...f.properties },
        }));
      } catch {
        return [f];
      }
    });

  fs.writeFileSync(
    path.join(data, "mompox-flood-smooth.geojson"),
    JSON.stringify({ type: "FeatureCollection", features: valid }),
  );
  fs.writeFileSync(path.join(data, "mompox-flood-levels.geojson"), JSON.stringify({ type: "FeatureCollection", features: valid }));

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

  for (const row of audit.areas) {
    console.log(`flood level ${row.level_m} m area_m2`, row.area_m2);
  }
  console.log("river_level_m", audit.river_level_m, "vertical_scale", audit.vertical_scale, "monotonic", audit.monotonic_area);

  fs.writeFileSync(
    path.join(data, "mompox-flood-audit.json"),
    JSON.stringify(
      {
        ...audit,
        dropped: [
          "illustrative strip polygons (mompox-flood-levels from pilot)",
          "building-footprint-only flood (run 3: invisible water)",
          "mompox-river.geojson centreline buffer",
        ],
        flood_step_m: 0.25,
        smooth_step_features: valid.length,
      },
      null,
      2,
    ),
  );

  console.log("wrote dem flood-smooth", valid.length, "buildings", buildings.features.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});