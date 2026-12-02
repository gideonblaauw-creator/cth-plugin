#!/usr/bin/env node
/**
 * v2 marketing orbit — 30 s · 1920×1080 · 900 frames.
 * Usage: node render-v2.mjs --shot shots/mompox-v2-30s.json
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { spawnSync } from "node:child_process";
import { SWIFTSHADER_ARGS } from "./lib/swiftshader.js";
import { isBlackFrame } from "./lib/black-frame.js";
import { startStaticServer } from "./lib/server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
  let shotPath = null;
  let out = null;
  for (let i = 2; i < argv.length; i++) {
    if (argv[i] === "--shot") shotPath = path.resolve(argv[++i]);
    else if (argv[i] === "--out") out = path.resolve(argv[++i]);
    else if (!argv[i].startsWith("-") && argv[i].endsWith(".json")) shotPath = path.resolve(argv[i]);
  }
  if (!shotPath) throw new Error("Usage: node render-v2.mjs --shot shots/<id>.json [--out dir]");
  const shot = JSON.parse(fs.readFileSync(shotPath, "utf8"));
  if (!out) out = path.join(__dirname, "out", shot.id || path.basename(shotPath, ".json"));
  return { shot, out };
}

function floodMompox(tSec, riseS = 20, maxM = 3) {
  if (tSec <= 0) return 0;
  if (tSec >= riseS) return maxM;
  return (tSec / riseS) * maxM;
}

function runFfmpeg(args) {
  const r = spawnSync("ffmpeg", ["-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr?.slice(-1200));
}

function encodeMaster(framesDir, fps, outMp4) {
  runFfmpeg([
    "-framerate", String(fps),
    "-start_number", "1",
    "-i", path.join(framesDir, "frame_%06d.png"),
    "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
    "-movflags", "+faststart", outMp4,
  ]);
}

function encodeWeb720(master, outWeb) {
  for (const crf of [26, 28, 30, 32]) {
    runFfmpeg([
      "-i", master,
      "-vf", "scale=1280:-2",
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", String(crf), "-preset", "medium",
      "-movflags", "+faststart", "-an", outWeb,
    ]);
    const mb = fs.statSync(outWeb).size / 1e6;
    if (mb < 10) return { crf, mb };
  }
  return { crf: 32, mb: fs.statSync(outWeb).size / 1e6 };
}

function contactFromMp4(mp4, outPng, totalFrames = 900, frames = 12) {
  const tmpDir = path.join(path.dirname(outPng), "contact-tmp");
  fs.mkdirSync(tmpDir, { recursive: true });
  const picks = [];
  for (let i = 0; i < frames; i++) {
    const n = Math.min(totalFrames - 1, Math.round((i / (frames - 1)) * (totalFrames - 1)));
    const out = path.join(tmpDir, `c${String(i).padStart(2, "0")}.png`);
    runFfmpeg([
      "-i", mp4, "-vf", `select=eq(n\\,${n})`, "-vframes", "1", out,
    ]);
    picks.push(out);
  }
  const scales = picks.map((_, i) => `[${i}:v]scale=480:-1[v${i}]`).join(";");
  const row0 = `[v0][v1][v2][v3]hstack=inputs=4[r0]`;
  const row1 = `[v4][v5][v6][v7]hstack=inputs=4[r1]`;
  const row2 = `[v8][v9][v10][v11]hstack=inputs=4[r2]`;
  const stack = `[r0][r1][r2]vstack=inputs=3`;
  runFfmpeg([
    ...picks.flatMap((p) => ["-i", p]),
    "-filter_complex", `${scales};${row0};${row1};${row2};${stack}`,
    outPng,
  ]);
}

function ffprobeJson(file) {
  const r = spawnSync(
    "ffprobe",
    ["-v", "quiet", "-print_format", "json", "-show_format", "-show_streams", file],
    { encoding: "utf8" },
  );
  return JSON.parse(r.stdout || "{}");
}

function mpdecimateUnique(mp4) {
  const log = spawnSync(
    "ffmpeg",
    ["-i", mp4, "-vf", "mpdecimate", "-f", "null", "-"],
    { encoding: "utf8" },
  );
  const m = (log.stderr || "").match(/n:\s*(\d+)/);
  const drops = m ? parseInt(m[1], 10) : null;
  const total = 900;
  return drops != null ? total - drops : null;
}

async function captureFrames(shot, out) {
  const fps = shot.fps ?? 30;
  const durationS = shot.duration_s ?? 30;
  const total = Math.round(durationS * fps);
  const viewport = shot.viewport || { width: 1920, height: 1080 };
  const framesDir = path.join(out, "frames");
  fs.mkdirSync(framesDir, { recursive: true });

  const q = new URLSearchParams(shot.camera || {}).toString();
  const scene = shot.scene || "/scenes/mompox-v2.html";
  const { port, close } = await startStaticServer();
  const url = `http://127.0.0.1:${port}${scene}?${q}`;

  const browser = await chromium.launch({ headless: true, args: SWIFTSHADER_ARGS });
  const page = await (await browser.newContext({ viewport, deviceScaleFactor: 1 })).newPage();
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 180000 });
  await page.waitForFunction(() => window.__datalabEngine?.ready === true, null, { timeout: 300000 });

  const baseBearing = Number(shot.camera?.bearing ?? 125);
  const riseS = shot.flood?.rise_s ?? 20;
  const maxFlood = shot.flood?.max_m ?? 3;
  const timings = [];

  const wall0 = Date.now();
  for (let frame = 0; frame < total; frame++) {
    const tSec = frame / fps;
    const tNorm = frame / total;
    const bearing = (baseBearing + tNorm * 360) % 360;
    let payload = { bearing, pitch: Number(shot.camera?.pitch ?? 57), t: tNorm, tSec };

    if (shot.scenario === "mompox") {
      payload.floodM = Math.round(floodMompox(tSec, riseS, maxFlood) * 10) / 10;
    } else if (shot.scenario === "baviera") {
      payload.windDir = 315 + 4 * Math.sin(tNorm * Math.PI * 2);
      payload.intensity = 1 + 0.1 * Math.sin(tNorm * Math.PI * 2 + 0.6);
    }

    const f0 = Date.now();
    await page.evaluate((args) => window.__datalabEngine.setFrame(args), payload);
    await page.evaluate(() => window.__datalabEngine.waitRender());

    const fname = path.join(framesDir, `frame_${String(frame + 1).padStart(6, "0")}.png`);
    await page.screenshot({ path: fname, type: "png" });
    const bf = isBlackFrame(fname);
    if (bf.black) console.warn(`black frame ${frame + 1}`);
    timings.push((Date.now() - f0) / 1000);
    if (frame % 60 === 0) {
      console.log(`frame ${frame + 1}/${total}`, shot.scenario, JSON.stringify(payload).slice(0, 80));
    }
  }

  await browser.close();
  close();
  return { framesDir, total, fps, timings, wall_s: (Date.now() - wall0) / 1000 };
}

async function main() {
  const { shot, out } = parseArgs(process.argv);
  fs.mkdirSync(out, { recursive: true });
  const prep = shot.prepare_script;
  if (prep) {
    const prepRun = spawnSync("node", [path.join(__dirname, prep)], { stdio: "inherit" });
    if (prepRun.status !== 0) {
      throw new Error(`prepare failed: ${prep}`);
    }
  }

  const cap = await captureFrames(shot, out);
  const master = path.join(out, `${shot.id}-master.mp4`);
  encodeMaster(cap.framesDir, cap.fps, master);
  const web = path.join(out, `${shot.id}-web-720p.mp4`);
  const webMeta = encodeWeb720(master, web);
  const poster = path.join(out, `${shot.id}-poster.jpg`);
  runFfmpeg(["-i", master, "-vf", "select=eq(n\\,450)", "-vframes", "1", "-q:v", "2", poster]);

  const heroes = [1, 450, 900].map((i, n) => {
    const src = path.join(cap.framesDir, `frame_${String(i).padStart(6, "0")}.png`);
    const dest = path.join(out, `hero-${n + 1}.png`);
    fs.copyFileSync(src, dest);
    return dest;
  });

  const contact = path.join(out, `${shot.id}-contact-12.png`);
  contactFromMp4(master, contact, cap.total);

  const probe = ffprobeJson(master);
  const unique = mpdecimateUnique(master);
  const meta = {
    ...shot,
    frames: cap.total,
    wall_s: cap.wall_s,
    spf_mean: cap.timings.reduce((a, b) => a + b, 0) / cap.timings.length,
    master_bytes: fs.statSync(master).size,
    web_bytes: fs.statSync(web).size,
    web_crf: webMeta.crf,
    unique_frames_mpdecimate: unique,
    ffprobe: probe.format,
  };
  fs.writeFileSync(path.join(out, "render-meta.json"), JSON.stringify(meta, null, 2));

  const art = "/opt/cursor/artifacts";
  fs.mkdirSync(art, { recursive: true });
  for (const p of [master, web, poster, contact, ...heroes]) {
    fs.copyFileSync(p, path.join(art, path.basename(p)));
  }
  fs.copyFileSync(path.join(out, "render-meta.json"), path.join(art, `${shot.id}-render-meta.json`));
  console.log(JSON.stringify(meta, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});