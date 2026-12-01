#!/usr/bin/env node
/** PDF @ 1440×810: navigate index.html#/<i>, wait for Reveal + fonts/images, merge with img2pdf. */
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const SLUG = "fluvia-mompox-2026-12";
const LANG = (process.argv[2] || "es").toLowerCase() === "en" ? "en" : "es";
const PDF_ARG = process.argv[3];
const TOTAL = 10;
const require = createRequire(path.resolve(DECK_ROOT, "../../tools/reveal/package.json"));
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
  await page.waitForFunction(() => typeof Reveal !== "undefined" && Reveal.isReady(), { timeout: 120000 });
  await page.waitForFunction((i) => Reveal.getIndices().h === i, { timeout: 45000 }, index);
  await page.evaluate(() => document.fonts?.ready);
  await page
    .waitForFunction(
      () => [...document.images].every((img) => img.complete && (img.naturalWidth > 0 || img.classList.contains("fp-video-poster-print"))),
      { timeout: 20000 }
    )
    .catch(() => {});
  await new Promise((r) => setTimeout(r, 600));
}

const { server, baseUrl } = await startStaticServer(DECK_ROOT);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 810, deviceScaleFactor: 1 });

const reviewDir = path.join(DECK_ROOT, "review");
const shots = [];
for (let i = 0; i < TOTAL; i++) {
  const hash = i === 0 ? "#/" : `#/${i}`;
  await page.goto(`${baseUrl}index.html?decktape=1&lang=${LANG}${hash}`, { waitUntil: "networkidle0", timeout: 120000 });
  await waitForSlide(page, i);
  const out = path.join(reviewDir, `slide-${LANG}-${String(i + 1).padStart(2, "0")}.png`);
  await page.screenshot({ path: out, type: "png" });
  shots.push(out);
}
const pdfOut = PDF_ARG || path.join(DECK_ROOT, LANG === "en" ? `${SLUG}-en.pdf` : `${SLUG}.pdf`);
execSync(`python3 -m img2pdf -o ${JSON.stringify(pdfOut)} ${shots.map((s) => JSON.stringify(s)).join(" ")}`, {
  stdio: "inherit",
});
await browser.close();
server.close();
console.log(`PDF ${pdfOut} (${TOTAL} pages)`);