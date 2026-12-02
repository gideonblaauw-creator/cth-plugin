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
import { stitchVideo, runFfmpeg } from "./lib/ffmpeg.js";
import { labeledContactSheet } from "./lib/label-contact.js";
import { bearingMatches } from "./lib/bearing.js";
import { runFreezeDetect } from "./lib/freezedetect.js";
import { BOLIVAR_SETUP_POLISH } from "./shots/lib/bolivar-setup-polish.js";
import { BOLIVAR_FRAME_APPLY } from "./shots/lib/bolivar-frame-apply.js";
import { MOMPOX_SETUP_POLISH } from "./shots/lib/mompox-setup-polish.js";
import { MOMPOX_FRAME_APPLY } from "./shots/lib/mompox-frame-apply.js";

const POLISH = {
  bolivar: { setupTail: BOLIVAR_SETUP_POLISH, frameApply: BOLIVAR_FRAME_APPLY, pitch: 60 },
  mompox: { setupTail: MOMPOX_SETUP_POLISH, frameApply: MOMPOX_FRAME_APPLY, pitch: 52 },
};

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
      if (tr.bearing != null) map.jumpTo?.({ bearing: tr.bearing }) || map.setBearing(tr.bearing);
      if (tr.pitch != null) map.setPitch(tr.pitch);
      if (tr.zoom != null) map.setZoom(tr.zoom);
    } else if (tr.type === "selector") {
      dispatchInput(document.querySelector(tr.selector), tr.value);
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
      await page.click(step.selector, {
        timeout: step.timeout || 60000,
        noWaitAfter: true,
        force: step.force !== false,
      });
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
      if (tr.property === "bearing") row.bearing = v;
      if (tr.property === "pitch") row.pitch = v;
      if (tr.property === "zoom") row.zoom = v;
      payload.push(row);
    } else if (tr.type === "selector") {
      payload.push({ type: "selector", selector: tr.selector, value: v });
    } else if (tr.type === "eval") {
      payload.push({ type: "eval", body: tr.body, value: v });
    }
  }
  return payload;
}

function contactFrameIndices(total) {
  return [0, 1, 2, 3, 4, 5].map((i) =>
    Math.min(total, Math.max(1, Math.round((i / 6) * total) + (i === 0 ? 1 : 0)))
  );
}

function applyPolishPreset(shot) {
  const pack = shot.polish ? POLISH[shot.polish] : null;
  if (!pack) return;
  shot.setup = [...(shot.setup || []), { type: "js", expression: pack.setupTail }];
  shot.frame_apply = { js: pack.frameApply };
  if (shot.camera?.pitch == null) shot.camera = { ...shot.camera, pitch: pack.pitch };
}

async function main() {
  const { shotPath, outOverride, keepFrames } = parseArgs(process.argv.slice(2));
  const shot = loadShot(path.resolve(shotPath));
  applyPolishPreset(shot);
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
  const logPath = path.join(outDir, "frame-log.jsonl");
  fs.writeFileSync(logPath, "");

  const chromiumArgs = [...DEFAULT_GL, ...(shot.chromium_args || [])];
  const mapExpr = shot.map || shot.map_idle?.map;
  const pitchLock = shot.camera?.pitch ?? 60;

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

  if (shot.disable_autoplay?.js) await page.evaluate(shot.disable_autoplay.js);
  if (shot.quiet?.js) await page.evaluate(shot.quiet.js);

  if (shot.preflight?.smoke_canvas) {
    const ok = await page.evaluate(() => !!document.getElementById("cth-smoke-overlay"));
    if (!ok) throw new Error("Smoke overlay canvas missing after polish setup");
    console.log("smoke canvas preflight ok");
  }
  if (shot.preflight?.flood_hud) {
    const ok = await page.evaluate(() => !!document.getElementById("cth-flood-hud"));
    if (!ok) throw new Error("Flood HUD missing after polish setup");
    console.log("flood HUD preflight ok");
  }

  const waitIdle = async () => {
    if (!mapExpr) {
      await page.waitForTimeout(32);
      return;
    }
    await page.evaluate(async ({ mapExpr, timeoutMs }) => {
      const resolveMap = new Function("return " + mapExpr)();
      const map = typeof resolveMap === "function" ? resolveMap() : resolveMap;
      if (!map) return { ok: false, reason: "no map" };
      const timeout = timeoutMs || 8000;
      const raf2 = () =>
        new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      const start = performance.now();
      const moving = () =>
        typeof map.isMoving === "function" ? map.isMoving() : false;
      const loaded = () =>
        typeof map.loaded === "function" ? map.loaded() : true;
      while (performance.now() - start < timeout) {
        if (loaded() && !moving()) {
          await raf2();
          return { ok: true };
        }
        await new Promise((r) => {
          if (typeof map.once === "function") {
            const done = () => r();
            map.once("idle", done);
            setTimeout(done, 120);
          } else setTimeout(r, 50);
        });
      }
      await raf2();
      return { ok: true, timedOut: true };
    }, {
      mapExpr,
      timeoutMs: shot.map_idle?.timeout_ms ?? 2500,
    });
  };

  const frameMeta = [];

  for (let frame = 0; frame < totalFrames; frame++) {
    const tNorm = frame / totalFrames;
    let meta = { frame: frame + 1, t: tNorm };

    if (shot.frame_apply?.js) {
      const result = await page.evaluate(async ({ source, args }) => {
        const fn = (0, eval)("(" + source + ")");
        return fn(args);
      }, {
        source: shot.frame_apply.js,
        args: { t: tNorm, frame: frame + 1, fps, durationS, pitch: pitchLock },
      });
      meta = { ...meta, ...result };
      if (result?.targetBearing != null && result?.actualBearing != null) {
        if (!bearingMatches(result.targetBearing, result.actualBearing, shot.verify?.bearing_tol ?? 3)) {
          console.warn(
            `bearing mismatch frame ${frame + 1}: target=${result.targetBearing} actual=${result.actualBearing}`
          );
        }
      }
    } else {
      const tracksPayload = buildTrackValues(shot.tracks, tNorm);
      await page.evaluate(APPLY_TRACKS_FN, { tracksPayload, t: tNorm });
    }

    await waitIdle();
    const fname = path.join(framesDir, `frame_${String(frame + 1).padStart(6, "0")}.png`);
    await page.screenshot({ path: fname, type: "png" });
    fs.appendFileSync(logPath, `${JSON.stringify(meta)}\n`);
    frameMeta.push(meta);
    if (frame % 30 === 0) {
      console.log(
        `frame ${frame + 1}/${totalFrames}`,
        meta.targetBearing != null ? `bearing=${Math.round(meta.actualBearing)}°` : "",
        meta.flood != null ? `flood=${meta.flood}` : "",
        meta.hour != null ? `hour=${meta.hour}` : ""
      );
    }
  }

  await browser.close();

  const outBase = path.join(outDir, shot.output_basename || "walkthrough");
  const outputs = stitchVideo(framesDir, fps, outBase, durationS);

  const pickIdx = contactFrameIndices(totalFrames);
  const pickPaths = pickIdx.map((n) => path.join(framesDir, `frame_${String(n).padStart(6, "0")}.png`));
  const labels = pickIdx.map((n) => {
    const m = frameMeta[n - 1] || {};
    const parts = [`f${String(n).padStart(3, "0")}`];
    if (m.targetBearing != null) parts.push(`brg ${Math.round(m.actualBearing)}°`);
    if (m.flood != null) parts.push(`flood +${m.flood}m`);
    if (m.filterLevel != null) parts.push(`flt ${m.filterLevel}`);
    if (m.hour != null) parts.push(`hr ${m.hour}`);
    if (m.windDir != null) parts.push(`wind ${m.windDir}°`);
    return parts.join(" · ");
  });
  const labeledContact = `${outBase}-contact-labeled.png`;
  if (pickPaths.every((p) => fs.existsSync(p))) {
    labeledContactSheet(pickPaths, labels, labeledContact);
    fs.copyFileSync(labeledContact, outputs.contact);
  }

  const freeze = runFreezeDetect(outputs.mp4);
  const freezePath = path.join(outDir, "freeze-report.txt");
  fs.writeFileSync(freezePath, freeze.stderrExcerpt || "(no freeze events)");
  console.log(
    JSON.stringify(
      { frames: totalFrames, log: logPath, freeze: freezePath, freezedetect: freeze.stderrExcerpt, ...outputs, labeledContact },
      null,
      2
    )
  );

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