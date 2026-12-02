#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = path.join(DECK_ROOT, "review");
const DIST_DIR = path.join(DECK_ROOT, "dist");

const require = createRequire(
  path.resolve(DECK_ROOT, "../../tools/reveal/package.json")
);
const puppeteer = require("puppeteer-core");
const executablePath = process.env.CHROME_PATH || "/usr/bin/google-chrome-stable";

function contentType(filePath) {
  const ext = path.extname(filePath);
  const map = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
  return map[ext] || "application/octet-stream";
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const filePath = path.join(rootDir, safe);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      res.setHeader("Content-Type", contentType(filePath));
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}/` }));
  });
}

async function gotoSlide(page, idx) {
  await page.evaluate((i) => Reveal.slide(i), idx);
  await new Promise((r) => setTimeout(r, 700));
}

async function shot(page, name) {
  const out = path.join(REVIEW, `interaction-${name}.png`);
  await page.screenshot({ path: out, type: "png" });
  return out;
}

const cases = [
  { id: "radar-revenue", slide: 12, async run(page) {} },
  {
    id: "radar-equal",
    slide: 12,
    async run(page) {
      await page.click('[data-radar-mode="equal"]');
      await new Promise((r) => setTimeout(r, 400));
    },
  },
  {
    id: "scenario-default",
    slide: 13,
    async run(page) {
      await page.evaluate(() => {
        const p = document.getElementById("slider-programs");
        const s = document.getElementById("slider-sandbox");
        if (p) { p.value = "100"; p.dispatchEvent(new Event("input")); }
        if (s) { s.value = "10"; s.dispatchEvent(new Event("input")); }
      });
    },
  },
  {
    id: "scenario-min",
    slide: 13,
    async run(page) {
      await page.evaluate(() => {
        const p = document.getElementById("slider-programs");
        const s = document.getElementById("slider-sandbox");
        if (p) { p.value = p.min; p.dispatchEvent(new Event("input")); }
        if (s) { s.value = s.min; s.dispatchEvent(new Event("input")); }
      });
    },
  },
  {
    id: "scenario-max",
    slide: 13,
    async run(page) {
      await page.evaluate(() => {
        const p = document.getElementById("slider-programs");
        const s = document.getElementById("slider-sandbox");
        if (p) { p.value = p.max; p.dispatchEvent(new Event("input")); }
        if (s) { s.value = s.max; s.dispatchEvent(new Event("input")); }
      });
    },
  },
  {
    id: "year-2026",
    slide: 14,
    async run(page) {
      await page.click('#year-toggle [data-year="2026"]');
    },
  },
  {
    id: "year-2027",
    slide: 14,
    async run(page) {
      await page.click('#year-toggle [data-year="2027"]');
    },
  },
];

const { server, baseUrl } = await startStaticServer(DIST_DIR);
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox", "--disable-gpu"] });

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(`${baseUrl}index.html`, { waitUntil: "networkidle0", timeout: 120000 });
  await page.waitForFunction(() => typeof Reveal !== "undefined");
  for (const c of cases) {
    await gotoSlide(page, c.slide);
    if (c.run) await c.run(page);
    await shot(page, c.id);
    console.log("interaction:", c.id);
  }
} finally {
  await browser.close();
  server.close();
}