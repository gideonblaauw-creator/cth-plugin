/** Terrarium DEM download, river-connected flood-fill, grid → GeoJSON. */
import { PNG } from "pngjs";
import * as turf from "@turf/turf";

const TERRARIUM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

export function decodeTerrarium(r, g, b) {
  return r * 256 + g + b / 256 - 32768;
}

export function lonToTileX(lon, z) {
  return Math.floor(((lon + 180) / 360) * 2 ** z);
}

export function latToTileY(lat, z) {
  const r = (lat * Math.PI) / 180;
  return Math.floor(((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * 2 ** z);
}

export function tileBounds(z, x, y) {
  const n = 2 ** z;
  const west = (x / n) * 360 - 180;
  const east = ((x + 1) / n) * 360 - 180;
  const north = (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / n))) * 180) / Math.PI;
  const south = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 1)) / n))) * 180) / Math.PI;
  return { west, east, north, south };
}

async function fetchTile(z, x, y) {
  const url = TERRARIUM.replace("{z}", z).replace("{x}", x).replace("{y}", y);
  const r = await fetch(url, { signal: AbortSignal.timeout(60000) });
  if (!r.ok) throw new Error(`terrarium ${z}/${x}/${y} ${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  return PNG.sync.read(buf);
}

/** Mosaic z-level tiles for bbox; returns { elevations, cols, rows, west, south, lonStep, latStep }. */
export async function loadTerrariumMosaic(bbox, z = 15) {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  const x0 = lonToTileX(minLng, z);
  const x1 = lonToTileX(maxLng, z);
  const y0 = latToTileY(maxLat, z);
  const y1 = latToTileY(minLat, z);
  const tileW = x1 - x0 + 1;
  const tileH = y1 - y0 + 1;
  const cols = tileW * 256;
  const rows = tileH * 256;
  const elevations = Array.from({ length: rows }, () => new Float32Array(cols).fill(NaN));

  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const png = await fetchTile(z, tx, ty);
      const offX = (tx - x0) * 256;
      const offY = (ty - y0) * 256;
      for (let py = 0; py < 256; py++) {
        for (let px = 0; px < 256; px++) {
          const idx = (py * 256 + px) * 4;
          const r = png.data[idx];
          const g = png.data[idx + 1];
          const b = png.data[idx + 2];
          elevations[offY + py][offX + px] = decodeTerrarium(r, g, b);
        }
      }
    }
  }

  const tb0 = tileBounds(z, x0, y0);
  const tb1 = tileBounds(z, x1, y1);
  const west = tb0.west;
  const north = tb0.north;
  const south = tb1.south;
  const lonStep = (tb1.east - west) / cols;
  const latStep = (north - south) / rows;

  return { elevations, cols, rows, west, south, north, lonStep, latStep, z };
}

export function cellLngLat(row, col, meta) {
  const lng = meta.west + (col + 0.5) * meta.lonStep;
  const lat = meta.north - (row + 0.5) * meta.latStep;
  return [lng, lat];
}

function percentile(sorted, p) {
  if (!sorted.length) return NaN;
  const i = (p / 100) * (sorted.length - 1);
  const lo = Math.floor(i);
  const hi = Math.ceil(i);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (i - lo);
}

/** Point-in-polygon for river mask (ray casting). */
function pointInRing(lng, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    const intersect =
      yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-15) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInRiverPoly(lng, lat, riverPolys) {
  for (const coords of riverPolys) {
    if (pointInRing(lng, lat, coords[0])) return true;
  }
  return false;
}

export function riverMaskFromPolys(meta, riverPolys) {
  const mask = Array.from({ length: meta.rows }, () => new Uint8Array(meta.cols));
  if (!riverPolys.length) return mask;
  for (let r = 0; r < meta.rows; r++) {
    for (let c = 0; c < meta.cols; c++) {
      const [lng, lat] = cellLngLat(r, c, meta);
      if (pointInRiverPoly(lng, lat, riverPolys)) mask[r][c] = 1;
    }
  }
  return mask;
}

export function fallbackRiverMask(meta, westFraction = 0.1) {
  const mask = Array.from({ length: meta.rows }, () => new Uint8Array(meta.cols));
  const cut = Math.floor(meta.cols * westFraction);
  for (let r = 0; r < meta.rows; r++) {
    for (let c = 0; c < cut; c++) mask[r][c] = 1;
  }
  return mask;
}

/** Keep flood on the town bank only (not open river / far west) and within ~street reach inland. */
function refineFloodMask(wet, meta) {
  const eastMinCol = Math.floor(meta.cols * 0.1);
  for (let r = 0; r < meta.rows; r++) {
    for (let c = 0; c < meta.cols; c++) {
      if (c < eastMinCol) wet[r][c] = 0;
    }
  }
  return wet;
}

function maskWithinBuildingCorridor(wet, meta, extraSeeds, levelM) {
  if (!extraSeeds.length) return wet;
  const pad = 0.00035 + levelM * 0.00022;
  const lngs = extraSeeds.map((s) => s[0]);
  const lats = extraSeeds.map((s) => s[1]);
  const minLng = Math.min(...lngs) - pad;
  const maxLng = Math.max(...lngs) + pad;
  const minLat = Math.min(...lats) - pad;
  const maxLat = Math.max(...lats) + pad;
  for (let r = 0; r < meta.rows; r++) {
    for (let c = 0; c < meta.cols; c++) {
      if (!wet[r][c]) continue;
      const [lng, lat] = cellLngLat(r, c, meta);
      if (lng < minLng || lng > maxLng || lat < minLat || lat > maxLat) wet[r][c] = 0;
    }
  }
  return wet;
}

export function riverElevationPercentile(elevations, riverMask, pct = 8) {
  const vals = [];
  for (let r = 0; r < elevations.length; r++) {
    for (let c = 0; c < elevations[0].length; c++) {
      if (!riverMask[r][c]) continue;
      const e = elevations[r][c];
      if (Number.isFinite(e)) vals.push(e);
    }
  }
  vals.sort((a, b) => a - b);
  return percentile(vals, pct);
}

function gridFromLngLat(lng, lat, meta) {
  const col = Math.floor((lng - meta.west) / meta.lonStep);
  const row = Math.floor((meta.north - lat) / meta.latStep);
  if (row < 0 || col < 0 || row >= meta.rows || col >= meta.cols) return null;
  return [row, col];
}

function floodConnected(elevations, riverMask, riverLevel, thresh, meta, levelM, extraSeeds = []) {
  const rows = meta.rows;
  const cols = meta.cols;
  const latMid = (meta.north + meta.south) / 2;
  const mPerCol = meta.lonStep * 111320 * Math.cos((latMid * Math.PI) / 180);
  const maxCells = Math.ceil((100 + levelM * 220) / mPerCol);
  const wet = Array.from({ length: rows }, () => new Uint8Array(cols));
  const dist = Array.from({ length: rows }, () => new Int16Array(cols).fill(-1));
  const q = [];
  for (let r = 0; r < rows; r++) {
    let seeded = false;
    for (let c = 0; c < cols; c++) {
      if (!riverMask[r][c]) continue;
      const e = elevations[r][c];
      if (!Number.isFinite(e) || e > thresh) continue;
      wet[r][c] = 1;
      dist[r][c] = 0;
      q.push([r, c]);
      seeded = true;
    }
    if (!seeded) {
      for (let c = 0; c < Math.min(cols, Math.floor(cols * 0.14)); c++) {
        const e = elevations[r][c];
        if (!Number.isFinite(e)) continue;
        if (e <= riverLevel + 1.5) {
          wet[r][c] = 1;
          dist[r][c] = 0;
          q.push([r, c]);
          break;
        }
      }
    }
  }
  for (const [lng, lat] of extraSeeds) {
    const g = gridFromLngLat(lng, lat, meta);
    if (!g) continue;
    const [r, c] = g;
  if (!Number.isFinite(elevations[r][c])) continue;
    if (!wet[r][c]) {
      wet[r][c] = 1;
      dist[r][c] = 0;
      q.push([r, c]);
    }
  }
  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  let qi = 0;
  while (qi < q.length) {
    const [r, c] = q[qi++];
    const d0 = dist[r][c];
    if (d0 >= maxCells) continue;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (wet[nr][nc]) continue;
      const e = elevations[nr][nc];
      if (!Number.isFinite(e) || e > thresh) continue;
      wet[nr][nc] = 1;
      dist[nr][nc] = d0 + 1;
      q.push([nr, nc]);
    }
  }
  return wet;
}

function orMask(a, b) {
  for (let r = 0; r < a.length; r++) {
    for (let c = 0; c < a[0].length; c++) {
      if (b[r][c]) a[r][c] = 1;
    }
  }
  return a;
}

function maskAreaM2(mask, meta) {
  const latMid = (meta.north + meta.south) / 2;
  const mPerLon = 111320 * Math.cos((latMid * Math.PI) / 180);
  const mPerLat = 110540;
  const cell = meta.lonStep * mPerLon * meta.latStep * mPerLat;
  let n = 0;
  for (const row of mask) {
    for (let c = 0; c < row.length; c++) if (row[c]) n++;
  }
  return n * cell;
}

function maskToFeature(mask, meta) {
  const rows = meta.rows;
  const cols = meta.cols;
  const block = 3;
  const rects = [];
  for (let r = 0; r < rows; r += block) {
    let c = 0;
    while (c < cols) {
      while (c < cols) {
        let wet = false;
        for (let dr = 0; dr < block && !wet; dr++) {
          for (let dc = 0; dc < block; dc++) {
            if (mask[r + dr]?.[c + dc]) {
              wet = true;
              break;
            }
          }
        }
        if (wet) break;
        c++;
      }
      const c0 = c;
      while (c < cols) {
        let wet = false;
        for (let dr = 0; dr < block && !wet; dr++) {
          for (let dc = 0; dc < block; dc++) {
            if (mask[r + dr]?.[c + dc]) wet = true;
          }
        }
        if (!wet) break;
        c++;
      }
      const c1 = Math.min(cols, c);
      if (c0 < c1) {
        const r1 = Math.min(rows, r + block);
        const lng0 = meta.west + c0 * meta.lonStep;
        const lng1 = meta.west + c1 * meta.lonStep;
        const latTop = meta.north - r * meta.latStep;
        const latBot = meta.north - r1 * meta.latStep;
        rects.push(turf.bboxPolygon([lng0, latBot, lng1, latTop]));
      }
    }
  }
  if (!rects.length) return null;
  let merged = rects[0];
  for (let i = 1; i < rects.length; i += 40) {
    try {
      merged = turf.union(turf.featureCollection([merged, ...rects.slice(i, i + 40)]));
    } catch {
      /* keep merged */
    }
  }
  try {
    merged = turf.buffer(merged, 0.008, { units: "kilometers" });
    merged = turf.buffer(merged, -0.006, { units: "kilometers" });
    merged = turf.simplify(merged, { tolerance: 0.00001, highQuality: true });
  } catch {
    /* keep */
  }
  return merged;
}

function clipToBbox(feat, bbox) {
  try {
    const box = turf.bboxPolygon(bbox);
    const x = turf.intersect(turf.featureCollection([feat, box]));
    return x || null;
  } catch {
    return feat;
  }
}

function townClipZone(extraSeeds, levelM) {
  const r = 0.028 + levelM * 0.042;
  const bufs = extraSeeds.slice(0, 400).map((s) => turf.buffer(turf.point(s), r, { units: "kilometers" }));
  if (!bufs.length) return null;
  let zone = bufs[0];
  for (let i = 1; i < bufs.length; i += 30) {
    try {
      zone = turf.union(turf.featureCollection([zone, ...bufs.slice(i, i + 30)]));
    } catch {
      /* keep */
    }
  }
  return zone;
}

function clipFloodToTown(feat, extraSeeds, levelM) {
  const zone = townClipZone(extraSeeds, levelM);
  if (!zone) return feat;
  try {
    return turf.intersect(turf.featureCollection([feat, zone])) || feat;
  } catch {
    return feat;
  }
}

export async function fetchRiverPolys(bbox) {
  const [minLat, minLng, maxLat, maxLng] = [bbox[1], bbox[0], bbox[3], bbox[2]];
  const q = `[out:json][timeout:45];(way["natural"="water"](${minLat},${minLng},${maxLat},${maxLng});way["waterway"="riverbank"](${minLat},${minLng},${maxLat},${maxLng}););out geom;`;
  const mirrors = [
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];
  for (const url of mirrors) {
    try {
      const r = await fetch(url, {
        method: "POST",
        body: q,
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(50000),
      });
      if (!r.ok) continue;
      const js = await r.json();
      const polys = [];
      for (const el of js.elements || []) {
        if (el.type !== "way" || !el.geometry?.length) continue;
        const ring = el.geometry.map((p) => [p.lon, p.lat]);
        if (ring[0][0] !== ring[ring.length - 1][0] || ring[0][1] !== ring[ring.length - 1][1]) {
          ring.push(ring[0]);
        }
        if (ring.length >= 4) polys.push([ring]);
      }
      if (polys.length) return polys;
    } catch {
      /* next */
    }
  }
  return [];
}

/**
 * @returns {{ features: object[], audit: object }}
 */
export async function buildDemFloodLevels(bbox, opts = {}) {
  const extraSeeds = opts.extraSeeds ?? [];
  const z = opts.z ?? 15;
  const meta = await loadTerrariumMosaic(bbox, z);
  const riverPolys = await fetchRiverPolys(bbox);
  let riverMask = riverPolys.length
    ? riverMaskFromPolys(meta, riverPolys)
    : fallbackRiverMask(meta);
  let riverLevel = riverElevationPercentile(meta.elevations, riverMask, opts.riverPct ?? 8);
  if (!Number.isFinite(riverLevel)) {
    const all = meta.elevations.flat().filter(Number.isFinite).sort((a, b) => a - b);
    riverLevel = percentile(all, 12);
  }

  let verticalScale = opts.verticalScale ?? opts.illustrativeScale ?? 2.75;
  const steps = [];
  for (let h = 0; h <= 3.0001; h += 0.25) steps.push(Math.round(h * 100) / 100);

  function buildLevels(scale) {
    const features = [];
    const areas = [];
    for (const levelM of steps) {
      const thresh = riverLevel + levelM * scale;
      let mask = floodConnected(
        meta.elevations,
        riverMask,
        riverLevel,
        thresh,
        meta,
        levelM,
        extraSeeds,
      );
      mask = refineFloodMask(mask, meta);
      let feat = maskToFeature(mask, meta);
      if (!feat) {
        areas.push({ level_m: levelM, area_m2: 0 });
        continue;
      }
      const area = maskAreaM2(mask, meta);
      feat = clipFloodToTown(feat, extraSeeds, levelM);
      feat = clipToBbox(feat, bbox) || feat;
      feat.properties = {
        level: levelM,
        kind: "flood",
        area_m2: Math.round(area),
        dem_threshold_m: Math.round(thresh * 10) / 10,
      };
      features.push(feat);
      areas.push({ level_m: levelM, area_m2: Math.round(area) });
    }
    return { features, areas };
  }

  const { features, areas } = buildLevels(verticalScale);
  const townPt = turf.point([(bbox[0] + bbox[2]) / 2 + 0.0018, (bbox[1] + bbox[3]) / 2]);
  const inside3 = features.find((f) => f.properties?.level === 3 && turf.booleanPointInPolygon(townPt, f));

  const monotonic = areas.every((a, i) => i === 0 || a.area_m2 >= areas[i - 1].area_m2);

  return {
    features,
    audit: {
      town_centre_in_level_3m: Boolean(inside3),
      method: "terrarium-dem-flood-fill",
      terrarium_z: z,
      bbox,
      river_polys: riverPolys.length,
      river_level_m: Math.round(riverLevel * 10) / 10,
      vertical_scale: verticalScale,
      areas,
      monotonic_area: monotonic,
      note:
        verticalScale > 1
          ? `Illustrative vertical scale ×${verticalScale} (Terrarium ~${Math.round((meta.lonStep * 111320 * Math.cos(((meta.north + meta.south) / 2) * (Math.PI / 180))) * 10) / 10} m/px at z${z}).`
          : null,
    },
  };
}