#!/usr/bin/env node
import { chromium } from "playwright";
import sharp from "sharp";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import fs from "node:fs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const PORT = 4177;
const VIEWPORT = { width: 1920, height: 1080 };

const EN_LEAK_ES = [
  /\bWHAT IS REIN\b/i,
  /\bHEADLINE KPIs\b/i,
  /\bCAPITAL IMPACT\b/i,
  /\bPICK A HUB\b/i,
  /\bNEXT DEPARTURES\b/i,
  /\bSHUFFLE STACK\b/i,
  /\bRE-FLIP\b/i,
  /\bFLIP BOARD\b/i,
  /\bPOSTER 0/i,
  /\bSOURCE\b/,
  /\bRoom\b/,
  /\bReader\b/,
  /\bFive university hubs\b/i,
  /\bbusiest call across the network\b/i,
  /\bCentral America\b/i,
];

function serveStatic(rootDir, port) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let urlPath = decodeURIComponent(req.url.split("?")[0]);
      if (urlPath === "/") urlPath = "/index.html";
      const filePath = path.join(rootDir, urlPath.replace(/^\//, ""));
      if (!filePath.startsWith(rootDir)) {
        res.writeHead(403);
        res.end();
        return;
      }
      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        const ext = path.extname(filePath);
        const types = {
          ".html": "text/html",
          ".css": "text/css",
          ".js": "application/javascript",
          ".json": "application/json",
          ".png": "image/png",
        };
        res.writeHead(200, { "Content-Type": types[ext] || "application/octet-stream" });
        res.end(data);
      });
    });
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

async function waitFlapsSettled(page) {
  await page.waitForFunction(
    () => document.querySelectorAll(".flap-inner.is-flipping").length === 0,
    { timeout: 20000 }
  );
  await page.waitForTimeout(500);
}

async function assertNoHudOverlap(page) {
  const result = await page.evaluate(() => {
    const hud = document.getElementById("deck-hud");
    const hudRect = hud.getBoundingClientRect();
    const room = document.body.classList.contains("mode-room");
    const posters = [...document.querySelectorAll(".poster")];
    for (let i = 0; i < posters.length; i++) {
      const p = posters[i].getBoundingClientRect();
      const n = Number(posters[i].dataset.poster);
      if (room && posters[i].classList.contains("is-visible")) {
        if (p.top < hudRect.bottom - 4) {
          return { ok: false, poster: n, reason: "hud-overlap", top: p.top, hudBottom: hudRect.bottom };
        }
      }
      if (p.width > 1924 || p.height > 1084) {
        return { ok: false, poster: n, reason: "canvas-overflow", w: p.width, h: p.height };
      }
    }
    return { ok: true };
  });
  if (!result.ok) throw new Error(`HUD/layout: ${JSON.stringify(result)}`);
}

async function rowFlapValues(page, selector) {
  return page.$$eval(`${selector} > .split-flap-row`, (rows) =>
    rows.map((row) =>
      [...row.querySelectorAll(".flap-tile")]
        .map((tile) => {
          if (tile.classList.contains("flap-tile--space")) return " ";
          const inner = tile.querySelector(".flap-inner");
          return inner?.dataset.target ?? "";
        })
        .join("")
    )
  );
}

/**
 * @param {string[]} filePaths
 * @param {number} cols
 * @param {number} rows
 * @param {string} outPath
 * @param {number} cellW
 * @param {number} cellH
 * @param {number} gap
 */
async function stitchGrid(filePaths, cols, rows, outPath, cellW, cellH, gap = 4) {
  if (filePaths.length !== cols * rows) {
    throw new Error(`stitchGrid expected ${cols * rows} images, got ${filePaths.length}`);
  }
  const composites = [];
  for (let i = 0; i < filePaths.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const resized = await sharp(filePaths[i])
      .resize(cellW, cellH, { fit: "cover", position: "centre" })
      .png()
      .toBuffer();
    composites.push({
      input: resized,
      left: col * (cellW + gap),
      top: row * (cellH + gap),
    });
  }
  const width = cols * cellW + (cols - 1) * gap;
  const height = rows * cellH + (rows - 1) * gap;
  await sharp({
    create: {
      width,
      height,
      channels: 3,
      background: "#EFECE6",
    },
  })
    .composite(composites)
    .png()
    .toFile(outPath);
}

async function assertContactSheet(outPath) {
  const meta = await sharp(outPath).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  if (w < 1800 || h > 480 || h < 400) {
    throw new Error(`contact-sheet must be 2×5 grid; got ${w}×${h}`);
  }
}

async function assertInteractiveProof(outPath) {
  const meta = await sharp(outPath).metadata();
  const w = meta.width ?? 0;
  const h = meta.height ?? 0;
  if (w < 1900 || h < 1050) {
    throw new Error(`interactive-proof must be 2×2 grid; got ${w}×${h}`);
  }
  const halfW = Math.floor(w / 2) - 2;
  const halfH = Math.floor(h / 2) - 2;
  const tl = await sharp(outPath)
    .extract({ left: 0, top: 0, width: halfW, height: halfH })
    .raw()
    .toBuffer();
  const br = await sharp(outPath)
    .extract({ left: halfW + 4, top: halfH + 4, width: halfW, height: halfH })
    .raw()
    .toBuffer();
  if (tl.equals(br)) {
    throw new Error("interactive-proof quadrants look identical (not a real 2×2)");
  }
}

const server = await serveStatic(DECK_ROOT, PORT);
const serverUrl = `http://127.0.0.1:${PORT}`;

const errors = [];
const failedRequests = [];

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
const page = await context.newPage();

page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
});
page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
page.on("requestfailed", (req) => failedRequests.push(req.url()));
page.on("response", (res) => {
  if (res.status() === 404) failedRequests.push(`404 ${res.url()}`);
});

await page.goto(`${serverUrl}/?rm`, { waitUntil: "networkidle" });
await waitFlapsSettled(page);

if (errors.length) throw new Error(errors.join("\n"));
if (failedRequests.length) throw new Error(`Assets failed: ${failedRequests.join(", ")}`);

const coverRows = await rowFlapValues(page, "#cover-flap-board");
for (const exp of ["REIN 2026", "US$42.2M", "5 HUBS"]) {
  if (!coverRows.includes(exp)) throw new Error(`Cover flap missing ${exp}: ${coverRows.join(" | ")}`);
}

await assertNoHudOverlap(page);

await page.goto(`${serverUrl}/?rm&still`, { waitUntil: "networkidle" });
for (let n = 1; n <= 10; n++) {
  await page.evaluate((num) => window.goPoster(num), n);
  await page.waitForTimeout(120);
  await assertNoHudOverlap(page);
}

await page.goto(`${serverUrl}/?still`, { waitUntil: "networkidle" });
await page.click("#btn-reader");
await page.click('button[data-lang="es"]');
await page.waitForTimeout(400);
const bodyText = await page.locator("body").innerText();
for (const pat of EN_LEAK_ES) {
  if (pat.test(bodyText)) throw new Error(`English leak in ES: ${pat}`);
}

await page.evaluate(() => window.goPoster(3));
await page.click('#poster-03 .source-sticker[data-source="capital"]');
await page.waitForSelector("#source-drawer.is-open");
const drawerEs = await page.locator("#drawer-body").innerText();
if (/mobilised across 23 deals/i.test(drawerEs)) throw new Error("Drawer stuck in English");

const drawerUrlTag = await page.evaluate(() => document.getElementById("drawer-url")?.tagName);
const drawerUrlHref = await page.getAttribute("#drawer-url", "href");
if (drawerUrlTag !== "A" || !drawerUrlHref?.includes("rein-yir-2026")) {
  throw new Error(`drawer-url must be <a href>; got ${drawerUrlTag} ${drawerUrlHref}`);
}

await page.click("#drawer-close");
await page.waitForSelector("#source-drawer:not(.is-open)");
await page.evaluate(() => window.goPoster(4));
await page.waitForTimeout(150);
const barEs = await page.locator("#capital-bars .bar-label").first().innerText();
if (!/Las 23|operaciones/i.test(barEs)) {
  throw new Error(`Poster 04 capital bars not translated: "${barEs}"`);
}

await page.click('button[data-lang="en"]');
await page.waitForTimeout(200);
const drawerEn = await page.locator("#drawer-body").innerText();
if (/movilizado por ventures/i.test(drawerEn)) throw new Error("Drawer stuck in Spanish");

for (const id of ["colombia", "peru", "costa-rica", "guatemala", "el-salvador"]) {
  await page.goto(`${serverUrl}/?rm&still`, { waitUntil: "networkidle" });
  await page.evaluate(() => window.goPoster(6));
  await page.click(`#zine-tabs button[data-hub="${id}"]`);
  await page.waitForTimeout(200);
  const front = await page.$eval(".zine-card.is-front", (el) => el.dataset.hub);
  if (front !== id) throw new Error(`Zine focus failed for ${id}, got ${front}`);
}

await page.goto(`${serverUrl}/?still`, { waitUntil: "networkidle" });
await page.evaluate(() => window.goPoster(3));
const kpiRows = await rowFlapValues(page, "#kpi-flap-board");
const expected = ["5", "~1,400", "US$42.2M", "23", "~1,000", "up to 4.3M t"];
for (const exp of expected) {
  if (!kpiRows.some((r) => r === exp)) throw new Error(`KPI row missing "${exp}": ${kpiRows.join(" | ")}`);
}
for (const row of kpiRows) {
  if (/^0+$/.test(row) || row.includes("###")) throw new Error(`Garbled KPI: ${row}`);
}

await page.goto(`${serverUrl}/?rm&still`, { waitUntil: "networkidle" });
await page.evaluate(() => {
  document.body.classList.add("mode-room");
  const scaler = document.getElementById("stage-scaler");
  if (scaler) scaler.style.transform = "scale(1)";
});

for (let n = 1; n <= 10; n++) {
  await page.evaluate((num) => window.goPoster(num), n);
  await page.waitForTimeout(150);
  await page.locator(".poster.is-visible").screenshot({
    path: path.join(REVIEW, `slide-${String(n).padStart(2, "0")}.png`),
  });
}

const slidePaths = Array.from({ length: 10 }, (_, i) =>
  path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`)
);
const contactOut = path.join(REVIEW, "contact-sheet.png");
await stitchGrid(slidePaths, 5, 2, contactOut, 384, 216, 4);
await assertContactSheet(contactOut);

await page.evaluate(() => window.goPoster(1));
await page.locator("#poster-01").screenshot({ path: path.join(REVIEW, "_proof-a.png") });
await page.evaluate(() => window.goPoster(3));
await page.locator("#poster-03").screenshot({ path: path.join(REVIEW, "_proof-b.png") });
await page.evaluate(() => window.goPoster(6));
await page.click('#zine-tabs button[data-hub="colombia"]');
await page.locator("#poster-06").screenshot({ path: path.join(REVIEW, "_proof-c.png") });
await page.goto(`${serverUrl}/?rm&still`, { waitUntil: "networkidle" });
await page.evaluate(() => {
  document.getElementById("stage-scaler").style.transform = "scale(1)";
});
await page.evaluate(() => window.goPoster(1));
await page.click('button[data-lang="es"]');
await page.click('#poster-01 .source-sticker[data-source="manifesto"]');
await page.waitForSelector("#source-drawer.is-open");
await page.waitForFunction(() => {
  const d = document.getElementById("source-drawer");
  if (!d?.classList.contains("is-open")) return false;
  const r = d.getBoundingClientRect();
  return r.width >= 400 && Math.abs(r.right - window.innerWidth) < 4;
});
await page.waitForTimeout(400);
const drawerEsTitle = await page.locator("#drawer-title").innerText();
if (!/REIN|¿Qué/i.test(drawerEsTitle)) throw new Error("ES drawer title not translated");
await page.screenshot({
  path: path.join(REVIEW, "_proof-d.png"),
  clip: { x: 0, y: 0, width: 1920, height: 1080 },
});

const proofPaths = ["_proof-a.png", "_proof-b.png", "_proof-c.png", "_proof-d.png"].map((f) =>
  path.join(REVIEW, f)
);
const interactiveOut = path.join(REVIEW, "interactive-proof.png");
await stitchGrid(proofPaths, 2, 2, interactiveOut, 960, 540, 4);
await assertInteractiveProof(interactiveOut);

fs.mkdirSync("/opt/cursor/artifacts", { recursive: true });
fs.copyFileSync(path.join(REVIEW, "contact-sheet.png"), "/opt/cursor/artifacts/contact-sheet.png");
fs.copyFileSync(path.join(REVIEW, "interactive-proof.png"), "/opt/cursor/artifacts/interactive-proof.png");

await browser.close();
server.close();

console.log("PASS: verify-and-capture complete");