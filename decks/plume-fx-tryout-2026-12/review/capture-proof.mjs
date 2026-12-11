#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { execSync, spawnSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = path.join(DECK_ROOT, "review");
const ARTIFACTS = "/opt/cursor/artifacts";

const require = createRequire(
  path.resolve(DECK_ROOT, "../../tools/reveal/package.json")
);
const puppeteer = require("puppeteer-core");

const executablePath = process.env.CHROME_PATH || "/usr/bin/google-chrome-stable";

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".jpg")) return "image/jpeg";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".woff2")) return "font/woff2";
  if (filePath.endsWith(".ttf")) return "font/ttf";
  return "application/octet-stream";
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      let filePath = path.join(rootDir, safe);
      if (!filePath.startsWith(rootDir) && safe.startsWith("reveal.js")) {
        filePath = path.join(rootDir, safe);
      }
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      res.setHeader("Content-Type", contentType(filePath));
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolve({ server, baseUrl: `http://127.0.0.1:${port}/` });
    });
  });
}

fs.mkdirSync(REVIEW, { recursive: true });
fs.mkdirSync(ARTIFACTS, { recursive: true });

const { server, baseUrl } = await startStaticServer(DECK_ROOT);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: [
    "--no-sandbox",
    "--disable-gpu",
    "--use-angle=swiftshader",
    "--use-gl=angle",
    "--enable-unsafe-swiftshader",
  ],
});

const consoleErrors = [];

try {
  const page = await browser.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => consoleErrors.push(String(err)));
  page.on("requestfailed", (req) => {
    const u = req.url();
    if (u.includes("analytics") || u.includes("favicon")) return;
    consoleErrors.push(`requestfailed: ${u}`);
  });

  const shot = async (url, outPath, viewport = { width: 1280, height: 720 }) => {
    await page.setViewport({ ...viewport, deviceScaleFactor: 1 });
    await page.goto(url, { waitUntil: "networkidle0", timeout: 120000 });
    await page.waitForFunction(() => typeof Reveal !== "undefined");
    await new Promise((r) => setTimeout(r, 300));
  };

  // ES slide 2 mid-animation
  await shot(`${baseUrl}index.html?lang=es#/1`, REVIEW + "/skip");
  await page.evaluate(() => Reveal.slide(1));
  await page.waitForFunction(() => window.CthPlumeFluid && window.CthPlumeFluid.isRunning(), {
    timeout: 15000,
  }).catch(() => {});
  await new Promise((r) => setTimeout(r, 2800));
  const esOut = path.join(REVIEW, "slide-02-es-mid.png");
  await page.screenshot({ path: esOut, type: "png" });

  const stillStage = await page.$("#plume-stage");
  if (stillStage) {
    await stillStage.screenshot({
      path: path.join(DECK_ROOT, "assets/plume-print-still.png"),
      type: "png",
    });
  }

  // EN
  await page.evaluate(() => window.setDeckLang("en"));
  await new Promise((r) => setTimeout(r, 600));
  const enOut = path.join(REVIEW, "slide-02-en-mid.png");
  await page.screenshot({ path: enOut, type: "png" });

  // print-pdf still view
  await page.goto(`${baseUrl}index.html?lang=es&print-pdf#/1`, {
    waitUntil: "networkidle0",
    timeout: 120000,
  });
  await new Promise((r) => setTimeout(r, 400));
  const printOut = path.join(REVIEW, "slide-02-print-pdf.png");
  await page.screenshot({ path: printOut, type: "png" });

  // Short frame sequence → MP4 (≤10s) ES
  await page.goto(`${baseUrl}index.html?lang=es#/1`, { waitUntil: "networkidle0" });
  await page.evaluate(() => Reveal.slide(1));
  await new Promise((r) => setTimeout(r, 1200));
  const framesDir = path.join(REVIEW, ".mp4-frames");
  fs.mkdirSync(framesDir, { recursive: true });
  const frameCount = 50;
  for (let i = 0; i < frameCount; i++) {
    const fp = path.join(framesDir, `f${String(i).padStart(3, "0")}.png`);
    await page.screenshot({ path: fp, type: "png" });
    await new Promise((r) => setTimeout(r, 140));
  }
  const mp4Out = path.join(ARTIFACTS, "plume-fx-slide2-es-1280x720.mp4");
  const ffmpeg = spawnSync(
    "ffmpeg",
    [
      "-y",
      "-framerate",
      "10",
      "-i",
      path.join(framesDir, "f%03d.png"),
      "-c:v",
      "libx264",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      mp4Out,
    ],
    { stdio: "inherit" }
  );
  if (ffmpeg.status !== 0) {
    console.warn("ffmpeg failed; frames in", framesDir);
  }

  fs.copyFileSync(esOut, path.join(ARTIFACTS, "plume-fx-slide2-es-mid.png"));
  fs.copyFileSync(enOut, path.join(ARTIFACTS, "plume-fx-slide2-en-mid.png"));
  fs.copyFileSync(printOut, path.join(ARTIFACTS, "plume-fx-slide2-print-pdf.png"));

  console.log(JSON.stringify({ esOut, enOut, printOut, mp4Out, consoleErrors }, null, 2));
} finally {
  await browser.close();
  server.close();
}

const hardErrors = consoleErrors.filter(
  (e) => !e.includes("Failed to load resource") && !e.startsWith("requestfailed:")
);
if (hardErrors.length) {
  console.error("console errors:", hardErrors);
  process.exit(2);
}