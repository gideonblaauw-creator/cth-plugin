#!/usr/bin/env node
/**
 * Deterministic twin frame capture — one PNG per timeline sample, ffmpeg stitch.
 * Usage: node render.mjs <shot.json> [--out <dir>] [--keep-frames]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { getEasing, sampleKeyframes } from "./lib/easing.js";
import { WAIT_MAP_IDLE_FN } from "./lib/map-idle.js";
import { stitchVideo } from "./lib/ffmpeg.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEFAULT_GL = [
  "--no-sandbox",
  "--use-angle=swiftshader",
  "--use-gl=swiftshader",
  "--enable-unsafe-swiftshader",
  "--autoplay-policy=no-user-gesture-required",
  "--disable-dev-shm-usage",
];

function parseArgs(argv) {
  const shotPath = argv.find((a) => !a.startsWith("-") && a.endsWith(".json"));
  if (!shotPath) {
    console.error("Usage: node render.mjs <shot.json> [--out dir] [--keep-frames]");
    process.exit(1);
  }
  const outIdx = argv.indexOf("--out");
  const outOverride = outIdx >= 0 ? argv[outIdx + 1] : null;
  const keepFrames = argv.includes("--keep-frames");
  return { shotPath, outOverride, keepFrames };
}

function loadShot(p) {
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

const APPLY_TRACKS_FN = `
async ({ tracksPayload, t }) => {
  const dispatchInput = (el, value) => {
    if (!el) return;
    if (el.type === "range" || el.tagName === "INPUT") {
      el.value = String(value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    }
  };
  for (const tr of tracksPayload) {
    if (tr.type === "map") {
      const map = new Function("return " + tr.mapExpr)();
      if (!map) continue;
      if (tr.bearing != null && typeof map.setBearing === "function") map.setBearing(tr.bearing);
      if (tr.pitch != null && typeof map.setPitch === "function") map.setPitch(tr.pitch);
      if (tr.zoom != null && typeof map.setZoom === "function") map.setZoom(tr.zoom);
      if (tr.center != null && typeof map.setCenter === "function") map.setCenter(tr.center);
    } else if (tr.type === "selector") {
      const el = document.querySelector(tr.selector);
      dispatchInput(el, tr.value);
    } else if (tr.type === "eval") {
      await new Function("t", "value", tr.body)(t, tr.value);
    }
  }
}
`;

async function runSetup(page, setup) {
  for (const step of setup || []) {
    if (step.type === "goto") {
      await page.goto(step.url, { waitUntil: "networkidle", timeout: step.timeout || 180000 });
    } else if (step.type === "click") {
      await page.click(step.selector, { timeout: step.timeout || 30000 });
      if (step.waitMs) await page.waitForTimeout(step.waitMs);
    } else if (step.type === "wait") {
      await page.waitForTimeout(step.ms || 1000);
    } else if (step.type === "js") {
      await page.evaluate(step.expression);
      if (step.waitMs) await page.waitForTimeout(step.waitMs);
    } else if (step.type === "waitForSelector") {
      await page.waitForSelector(step.selector, { timeout: step.timeout || 60000 });
    }
  }
}

function buildTrackValues(tracks, tNorm) {
  const payload = [];
  for (const tr of tracks || []) {
    const ease = getEasing(tr.easing || "linear");
    const v = sampleKeyframes(tr.keyframes, tNorm, ease);
    if (tr.type === "map") {
      const row = { type: "map", mapExpr: tr.map };
      if (tr.property === "bearing" || tr.properties?.includes("bearing")) row.bearing = v;
      else if (tr.property === "pitch") row.pitch = v;
      else if (tr.property === "zoom") row.zoom = v;
      else row.bearing = tr.property === "bearing" ? v : undefined;
      if (tr.property === "bearing") row.bearing = v;
      if (tr.property === "pitch") row.pitch = v;
      if (tr.property === "zoom") row.zoom = v;
      if (tr.property === "hour") {
        /* handled via paired eval track */
      }
      payload.push(row);
    } else if (tr.type === "selector") {
      payload.push({ type: "selector", selector: tr.selector, value: v });
    } else if (tr.type === "eval") {
      payload.push({ type: "eval", body: tr.body, value: v });
    } else if (tr.type === "map" && tr.property) {
      const row = { type: "map", mapExpr: tr.map };
      row[tr.property] = v;
      payload.push(row);
    }
  }
  return payload;
}

async function main() {
  const { shotPath, outOverride, keepFrames } = parseArgs(process.argv.slice(2));
  const shot = loadShot(path.resolve(shotPath));
  const fps = shot.fps ?? 30;
  const durationS = shot.duration_s ?? 11;
  const totalFrames = Math.round(durationS * fps);
  const viewport = shot.viewport || { width: 1280, height: 800 };
  const outDir =
    outOverride ||
    shot.output_dir ||
    path.join(__dirname, "out", path.basename(shotPath, ".json"));
  const framesDir = path.join(outDir, "frames");
  fs.mkdirSync(framesDir, { recursive: true });

  const chromiumArgs = [...DEFAULT_GL, ...(shot.chromium_args || [])];
  const mapExpr = shot.map || shot.map_idle?.map;

  const browser = await chromium.launch({ headless: true, args: chromiumArgs });
  const context = await browser.newContext({
    viewport,
    colorScheme: "light",
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  if (shot.capture_map?.hook_maplibre) {
    await page.addInitScript(() => {
      const hook = () => {
        const ml = window.maplibregl;
        if (!ml || ml.__cthHooked || !ml.Map) return false;
        const Orig = ml.Map;
        ml.Map = function (...args) {
          const m = new Orig(...args);
          window.__cthTwinMap = m;
          return m;
        };
        ml.__cthHooked = true;
        return true;
      };
      if (!hook()) {
        const id = setInterval(() => {
          if (hook()) clearInterval(id);
        }, 50);
      }
    });
  }

  const initialSetup = [{ type: "goto", url: shot.url }, ...(shot.setup || [])];
  await runSetup(page, initialSetup);

  if (shot.disable_autoplay?.js) {
    await page.evaluate(shot.disable_autoplay.js);
  }
  if (shot.quiet?.js) {
    await page.evaluate(shot.quiet.js);
  }

  const waitIdle = async () => {
    if (!mapExpr) {
      await page.waitForTimeout(16);
      return;
    }
    await page.evaluate(WAIT_MAP_IDLE_FN, {
      mapExpr,
      timeoutMs: shot.map_idle?.timeout_ms ?? 8000,
    });
  };

  for (let frame = 0; frame < totalFrames; frame++) {
    const tNorm = frame / totalFrames;
    if (shot.frame_apply?.js) {
      await page.evaluate(shot.frame_apply.js, { t: tNorm, frame, fps, durationS });
    } else {
      const tracksPayload = buildTrackValues(shot.tracks, tNorm);
      await page.evaluate(APPLY_TRACKS_FN, { tracksPayload, t: tNorm });
    }
    await waitIdle();
    const fname = path.join(framesDir, `frame_${String(frame + 1).padStart(6, "0")}.png`);
    await page.screenshot({ path: fname, type: "png" });
    if (frame % 30 === 0) console.log(`frame ${frame + 1}/${totalFrames}`);
  }

  await browser.close();

  const outBase = path.join(outDir, shot.output_basename || "walkthrough");
  const outputs = stitchVideo(framesDir, fps, outBase, durationS);
  console.log(JSON.stringify({ frames: totalFrames, ...outputs }, null, 2));

  if (!keepFrames) {
    for (const f of fs.readdirSync(framesDir)) {
      fs.unlinkSync(path.join(framesDir, f));
    }
    fs.rmdirSync(framesDir);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});