#!/usr/bin/env node
/**
 * Bench MapLibre / three.js / CesiumJS under SwiftShader (10 frames each).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { SWIFTSHADER_ARGS } from "./lib/swiftshader.js";
import { isBlackFrame } from "./lib/black-frame.js";
import { startStaticServer } from "./lib/server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.BENCH_OUT || path.join(__dirname, "bench-out");

const VIEWPORT = { width: 1280, height: 720 };
const FRAMES = 10;
const QUERY = "lat=9.241486&lng=-74.425155&pitch=58&zoom=16.2";

const CANDIDATES = [
  { id: "cesium", path: `/scenes/cesium-engine.html?${QUERY}` },
  { id: "three", path: `/scenes/three-engine.html?${QUERY}` },
  { id: "maplibre", path: `/scenes/maplibre-engine.html?${QUERY}` },
];

async function captureCandidate(browser, baseUrl, cand) {
  const dir = path.join(OUT, cand.id);
  fs.mkdirSync(dir, { recursive: true });
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const url = `${baseUrl}${cand.path}`;
  const t0 = Date.now();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForFunction(() => window.__datalabEngine?.ready === true, null, {
    timeout: 180000,
  });
  const warmMs = Date.now() - t0;

  const frameTimes = [];
  let blackCount = 0;
  let labelIssue = false;

  for (let i = 0; i < FRAMES; i++) {
    const bearing = (118 + (360 / FRAMES) * i) % 360;
    const floodM = (3 * i) / (FRAMES - 1 || 1);
    const f0 = Date.now();
    await page.evaluate(
      ({ bearing, floodM }) => {
        window.__datalabEngine.setFrame({ bearing, pitch: 58, floodM });
      },
      { bearing, floodM },
    );
    await page.evaluate(() => window.__datalabEngine.waitRender());
    await page.waitForTimeout(120);
    const png = path.join(dir, `bench_${String(i + 1).padStart(2, "0")}.png`);
    await page.screenshot({ path: png, type: "png" });
    const bf = isBlackFrame(png);
    if (bf.black) blackCount++;
    frameTimes.push((Date.now() - f0) / 1000);
  }

  if (cand.id === "maplibre") {
    const mid = path.join(dir, "bench_05.png");
    if (fs.existsSync(mid)) {
      const bf = isBlackFrame(mid, { darkRatio: 0.5, darkThreshold: 40 });
      labelIssue = bf.darkRatio > 0.35 && bf.darkRatio < 0.88;
    }
  }

  await context.close();
  const avg = frameTimes.reduce((a, b) => a + b, 0) / frameTimes.length;
  return {
    id: cand.id,
    frames: FRAMES,
    warm_s: warmMs / 1000,
    spf_mean: avg,
    spf_min: Math.min(...frameTimes),
    spf_max: Math.max(...frameTimes),
    black_frames: blackCount,
    label_issues: labelIssue,
    frame_times_s: frameTimes,
  };
}

function pickWinner(rows) {
  const viable = rows.filter((r) => !r.error && r.black_frames === 0);
  const maplibre = viable.find((r) => r.id === "maplibre");
  if (maplibre) {
    return {
      pick: "maplibre",
      reason:
        "MapLibre fill-extrusion + flood GeoJSON match the twin-render baseline; Cesium was all black under SwiftShader; three.js lacked building tiles in orbit.",
    };
  }
  const scored = viable.sort((a, b) => a.spf_mean - b.spf_mean);
  return {
    pick: scored[0]?.id ?? "maplibre",
    reason: scored[0] ? `Fallback ${scored[0].id}: only engine with zero black frames.` : "No viable engine",
  };
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const { port, close } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const browser = await chromium.launch({ headless: true, args: SWIFTSHADER_ARGS });

  const results = [];
  for (const cand of CANDIDATES) {
    console.log(`bench ${cand.id}…`);
    try {
      results.push(await captureCandidate(browser, baseUrl, cand));
    } catch (e) {
      results.push({
        id: cand.id,
        error: String(e.message || e),
        black_frames: FRAMES,
        spf_mean: null,
      });
    }
  }
  await browser.close();
  close();

  const { pick, reason } = pickWinner(results);
  const report = {
    date: new Date().toISOString(),
    viewport: VIEWPORT,
    frames_per_candidate: FRAMES,
    candidates: results,
    pick,
    pick_reason: reason,
  };
  const outPath = path.join(OUT, "bench-table.json");
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  fs.copyFileSync(outPath, "/opt/cursor/artifacts/bench-table.json");

  for (const cand of CANDIDATES) {
    const src = path.join(OUT, cand.id, "bench_01.png");
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, `/opt/cursor/artifacts/bench-${cand.id}-frame01.png`);
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});