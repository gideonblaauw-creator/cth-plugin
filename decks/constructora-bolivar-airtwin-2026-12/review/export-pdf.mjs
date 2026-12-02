#!/usr/bin/env node
/** Screenshot each Reveal slide @ 1440×810; optional DECK_LANG=es|en. */
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const SLUG = "constructora-bolivar-airtwin-2026-12";
const deckLang = (process.env.DECK_LANG || "es").toLowerCase() === "en" ? "en" : "es";
const require = createRequire(
  path.resolve(DECK_ROOT, "../../tools/reveal/package.json")
);
const puppeteer = require("puppeteer-core");
const executablePath =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) =>
    fs.existsSync(p)
  );

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".woff2")) return "font/woff2";
  if (filePath.endsWith(".ttf")) return "font/ttf";
  if (filePath.endsWith(".jpg")) return "image/jpeg";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".webm")) return "video/webm";
  if (filePath.endsWith(".mp4")) return "video/mp4";
  return "application/octet-stream";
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
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

async function waitForSlide(page, index) {
  await page.waitForFunction(
    () => typeof Reveal !== "undefined" && Reveal.isReady(),
    { timeout: 120000 }
  );
  await page.waitForFunction((i) => Reveal.getIndices().h === i, { timeout: 30000 }, index);
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForFunction(
    () => [...document.images].every((img) => img.complete && img.naturalWidth > 0),
    { timeout: 15000 }
  ).catch(() => {});
  await page.evaluate(() =>
    new Promise((resolve) => {
      const target = document.querySelector(".slides");
      if (!target) return resolve();
      let done = false;
      const finish = () => {
        if (!done) {
          done = true;
          resolve();
        }
      };
      target.addEventListener("transitionend", finish, { once: true });
      setTimeout(finish, 3000);
    })
  );
  await new Promise((r) => setTimeout(r, 1500));
}

const { server, baseUrl } = await startStaticServer(DECK_ROOT);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 810, deviceScaleFactor: 1 });

const langQuery = `decktape=1&lang=${deckLang}`;
await page.goto(`${baseUrl}index.html?${langQuery}#/`, {
  waitUntil: "networkidle0",
  timeout: 120000,
});
await waitForSlide(page, 0);
const total = await page.evaluate(() => Reveal.getTotalSlides());

const reviewDir =
  deckLang === "en" ? path.join(DECK_ROOT, "review", "en") : path.join(DECK_ROOT, "review");
fs.mkdirSync(reviewDir, { recursive: true });
const shots = [];
for (let i = 0; i < total; i++) {
  const hash = i === 0 ? "#/" : `#/${i}`;
  await page.goto(`${baseUrl}index.html?${langQuery}${hash}`, {
    waitUntil: "networkidle0",
    timeout: 120000,
  });
  await waitForSlide(page, i);
  const out = path.join(reviewDir, `slide-${String(i + 1).padStart(2, "0")}.png`);
  await page.screenshot({ path: out, type: "png" });
  shots.push(out);
}
const pdfOut =
  deckLang === "en"
    ? path.join(DECK_ROOT, `${SLUG}-en.pdf`)
    : path.join(DECK_ROOT, `${SLUG}.pdf`);
try {
  execSync(`python3 -m img2pdf -o ${JSON.stringify(pdfOut)} ${shots.map((s) => JSON.stringify(s)).join(" ")}`, {
    stdio: "inherit",
  });
} catch {
  console.warn("img2pdf unavailable; PNGs written, PDF skipped");
}
await browser.close();
server.close();
console.log(`PDF ${pdfOut} (${total} pages, lang=${deckLang})`);