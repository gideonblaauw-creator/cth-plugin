#!/usr/bin/env node
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { chromium } from "playwright";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const SLIDES = 10;

function serve(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const fp = path.join(dir, safe);
      if (!fp.startsWith(dir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        return res.end("not found");
      }
      const types = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".json": "application/json" };
      res.setHeader("Content-Type", types[path.extname(fp)] || "application/octet-stream");
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

const { server, url } = await serve(DECK_ROOT);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

await page.goto(`${url}index.html`, { waitUntil: "networkidle" });
await page.waitForFunction(() => document.body.classList.contains("kpis-ready"));
await page.waitForTimeout(500);

for (let i = 0; i < SLIDES; i++) {
  await page.evaluate((idx) => {
    document.querySelector(".slides-track").style.transform = `translateX(-${idx * 100}%)`;
    document.querySelectorAll(".chapter-rail button")[idx]?.setAttribute("aria-current", "true");
  }, i);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`) });
}

const tiles = [];
for (let i = 1; i <= SLIDES; i++) tiles.push(path.join(REVIEW, `slide-${String(i).padStart(2, "0")}.png`));
const tileW = 576;
const tileH = 324;
const tileBufs = await Promise.all(tiles.map((f) => sharp(f).resize(tileW, tileH).png({ compressionLevel: 6 }).toBuffer()));
const cols = 5;
const rows = 2;
const sheet = sharp({
  create: {
    width: tileW * cols,
    height: tileH * rows,
    channels: 3,
    background: "#0B2545",
  },
});
const composites = tileBufs.map((buf, i) => ({
  input: buf,
  left: (i % cols) * tileW,
  top: Math.floor(i / cols) * tileH,
}));
await sheet.composite(composites).png({ compressionLevel: 5 }).toFile(path.join(REVIEW, "contact-sheet.png"));

const page2 = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const shots = async (label, fn) => {
  const p = path.join(REVIEW, `_${label}.png`);
  await fn(page2);
  return p;
};

await page2.goto(`${url}index.html`, { waitUntil: "networkidle" });
await page2.waitForFunction(() => document.body.classList.contains("kpis-ready"));

const paths = [];
await page2.evaluate(() => {
  document.querySelector(".slides-track").style.transform = "translateX(-500%)";
});
await page2.waitForTimeout(400);
paths.push(await shots("globe", async (p) => p.screenshot({ path: path.join(REVIEW, "_globe.png") })));

await page2.evaluate(() => {
  document.querySelector(".slides-track").style.transform = "translateX(-600%)";
});
await page2.waitForTimeout(200);
await page2.evaluate(() => document.querySelector('.flip-toolbar button[data-view="country"]')?.click());
await page2.waitForTimeout(600);
paths.push(await shots("flip", async (p) => p.screenshot({ path: path.join(REVIEW, "_flip.png") })));

await page2.evaluate(() => {
  document.querySelector(".slides-track").style.transform = "translateX(-200%)";
});
await page2.evaluate(() => document.querySelector('.src-chip[data-source="headline.capital_mobilised_usd_m"]')?.click());
await page2.waitForTimeout(400);
paths.push(await shots("drawer", async (p) => p.screenshot({ path: path.join(REVIEW, "_drawer.png") })));

await page2.evaluate(() => {
  document.querySelector(".slides-track").style.transform = "translateX(-200%)";
});
await page2.waitForTimeout(250);
await page2.evaluate(() => document.querySelector('.src-chip[data-source="headline.capital_mobilised_usd_m"]')?.click());
await page2.waitForTimeout(350);
await page2.evaluate(() => document.querySelector('[data-action="lang"]')?.click());
await page2.waitForTimeout(450);
paths.push(await shots("es", async (p) => p.screenshot({ path: path.join(REVIEW, "_es.png"), fullPage: false })));

const collagePieces = ["_globe.png", "_flip.png", "_drawer.png", "_es.png"].map((f) =>
  path.join(REVIEW, f)
);
const half = await Promise.all(
  collagePieces.map((f) => sharp(f).resize(960, 540, { fit: "cover" }).toBuffer())
);
await sharp({
  create: { width: 1920, height: 1080, channels: 3, background: "#0B2545" },
})
  .composite([
    { input: half[0], left: 0, top: 0 },
    { input: half[1], left: 960, top: 0 },
    { input: half[2], left: 0, top: 540 },
    { input: half[3], left: 960, top: 540 },
  ])
  .png()
  .toFile(path.join(REVIEW, "interactive-proof.png"));

for (const f of ["_globe.png", "_flip.png", "_drawer.png", "_es.png"]) {
  try {
    fs.unlinkSync(path.join(REVIEW, f));
  } catch {
    /* ignore */
  }
}

const cs = fs.statSync(path.join(REVIEW, "contact-sheet.png"));
console.log(`contact-sheet.png ${(cs.size / 1024).toFixed(1)} KB`);

await browser.close();
server.close();