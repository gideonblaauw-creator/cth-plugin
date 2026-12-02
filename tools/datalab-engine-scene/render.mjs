#!/usr/bin/env node
/**
 * Territory-driven orbit capture — Playwright + ffmpeg (CPU / SwiftShader).
 * Usage: node render.mjs [--engine maplibre|three|cesium] [--territory path]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { SWIFTSHADER_ARGS } from "./lib/swiftshader.js";
import { isBlackFrame } from "./lib/black-frame.js";
import { startStaticServer } from "./lib/server.mjs";
import { stitchFromFrames } from "./lib/ffmpeg.mjs";
import { spawnSync } from "node:child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const DEFAULT_TERRITORY = path.resolve(
  __dirname,
  "../../decks/datalab-free-twin/territories/mompox/territory.json",
);

function parseArgs(argv) {
  let engine = "maplibre";
  let territory = DEFAULT_TERRITORY;
  let out = path.join(__dirname, "out", "mompox-orbit");
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--engine") engine = argv[++i];
    else if (argv[i] === "--territory") territory = path.resolve(argv[++i]);
    else if (argv[i] === "--out") out = path.resolve(argv[++i]);
  }
  return { engine, territory, out };
}

function loadTerritory(p) {
  const t = JSON.parse(fs.readFileSync(p, "utf8"));
  return t;
}

function scenePath(engine, t) {
  const lat = t.centre.lat;
  const lng = t.centre.lng;
  const pitch = t.map?.pitch ?? 58;
  const zoom = 16.2;
  const q = `lat=${lat}&lng=${lng}&pitch=${pitch}&zoom=${zoom}`;
  return `/scenes/${engine}-engine.html?${q}`;
}

function floodAt(tNorm, maxM = 3) {
  if (tNorm < 0.2) return 0;
  if (tNorm < 0.55) return ((tNorm - 0.2) / 0.35) * maxM;
  if (tNorm < 0.8) return maxM;
  return maxM * (1 - (tNorm - 0.8) / 0.2);
}

function montageFfmpeg(framePaths, outPath) {
  const n = framePaths.length;
  const cols = 4;
  const rows = Math.ceil(n / cols);
  const scales = framePaths.map((_, i) => `[${i}:v]scale=320:-1[v${i}]`).join(";");
  const rowParts = [];
  for (let r = 0; r < rows; r++) {
    const slice = framePaths.slice(r * cols, r * cols + cols);
    const tags = slice.map((_, c) => `[v${r * cols + c}]`).join("");
    rowParts.push(`${tags}hstack=inputs=${slice.length}[row${r}]`);
  }
  const vert = rowParts.map((_, r) => `[row${r}]`).join("");
  const filter = `${scales};${rowParts.join(";")};${vert}vstack=inputs=${rows}`;
  const args = ["-y", ...framePaths.flatMap((p) => ["-i", p]), "-filter_complex", filter, outPath];
  const res = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (res.status !== 0) throw new Error(res.stderr);
}

async function main() {
  const { engine, territory, out } = parseArgs(process.argv);
  const t = loadTerritory(territory);
  const benchPath = path.join(__dirname, "bench-out", "bench-table.json");
  let pick = engine;
  if (fs.existsSync(benchPath)) {
    try {
      pick = JSON.parse(fs.readFileSync(benchPath, "utf8")).pick || pick;
    } catch {
      /* keep cli engine */
    }
  }
  if (process.env.FORCE_ENGINE) pick = process.env.FORCE_ENGINE;

  const fps = 30;
  const durationS = 6;
  const totalFrames = durationS * fps;
  const viewport = { width: 1280, height: 720 };
  const maxFlood = Math.max(...(t.scenarios?.floodLevelsM || [3]));

  fs.mkdirSync(out, { recursive: true });
  const framesDir = path.join(out, "frames");
  fs.mkdirSync(framesDir, { recursive: true });

  const { port, close } = await startStaticServer();
  const url = `http://127.0.0.1:${port}${scenePath(pick, t)}`;

  const browser = await chromium.launch({ headless: true, args: SWIFTSHADER_ARGS });
  const context = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await context.newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 120000 });
  await page.waitForFunction(() => window.__datalabEngine?.ready === true, null, {
    timeout: 180000,
  });

  const baseBearing = t.map?.bearing ?? 118;
  const timings = [];

  for (let frame = 0; frame < totalFrames; frame++) {
    const tNorm = frame / totalFrames;
    const bearing = (baseBearing + tNorm * 360) % 360;
    const floodM = Math.round(floodAt(tNorm, maxFlood) * 10) / 10;
    const f0 = Date.now();
    await page.evaluate(
      ({ bearing, pitch, floodM }) => {
        window.__datalabEngine.setFrame({ bearing, pitch, floodM });
      },
      { bearing, pitch: t.map?.pitch ?? 58, floodM },
    );
    await page.evaluate(() => window.__datalabEngine.waitRender());
    await page.waitForTimeout(80);

    const fname = path.join(framesDir, `frame_${String(frame + 1).padStart(6, "0")}.png`);
    let attempts = 0;
    let bf = { black: true };
    while (attempts < 4) {
      await page.screenshot({ path: fname, type: "png" });
      bf = isBlackFrame(fname);
      if (!bf.black) break;
      attempts++;
      await page.waitForTimeout(250);
      await page.evaluate(() => window.__datalabEngine.waitRender());
    }
    if (bf.black) console.warn(`black frame ${frame + 1} after retries`);
    timings.push((Date.now() - f0) / 1000);
    if (frame % 30 === 0) console.log(`frame ${frame + 1}/${totalFrames} flood=${floodM}m`);
  }

  await browser.close();
  close();

  const mp4 = path.join(out, "mompox-orbit-6s.mp4");
  stitchFromFrames(framesDir, fps, mp4);

  const heroIdx = [1, Math.round(totalFrames * 0.45), totalFrames];
  const heroes = [];
  for (let i = 0; i < heroIdx.length; i++) {
    const src = path.join(framesDir, `frame_${String(heroIdx[i]).padStart(6, "0")}.png`);
    const dest = path.join(out, `hero-${i + 1}.png`);
    fs.copyFileSync(src, dest);
    heroes.push(dest);
  }

  const contactFrames = [];
  for (let i = 0; i < 12; i++) {
    const idx = Math.round((i / 11) * (totalFrames - 1)) + 1;
    contactFrames.push(path.join(framesDir, `frame_${String(idx).padStart(6, "0")}.png`));
  }
  const contact = path.join(out, "contact-12.png");
  montageFfmpeg(contactFrames, contact);

  for (const p of [...heroes, contact, mp4]) {
    const base = path.basename(p);
    fs.copyFileSync(p, path.join("/opt/cursor/artifacts", base));
  }
  fs.copyFileSync(path.join(out, "frames", "frame_000090.png"), "/opt/cursor/artifacts/hero-mid.png");

  const avgSpf = timings.reduce((a, b) => a + b, 0) / timings.length;
  const meta = {
    engine: pick,
    territory: t.id,
    frames: totalFrames,
    fps,
    duration_s: durationS,
    spf_mean: avgSpf,
    spf_estimate_12s_1080p: avgSpf * (12 * 30),
    outputs: { mp4, heroes, contact },
  };
  fs.writeFileSync(path.join(out, "render-meta.json"), JSON.stringify(meta, null, 2));
  console.log(JSON.stringify(meta, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});