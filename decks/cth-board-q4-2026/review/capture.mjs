#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = process.env.REVIEW_DIR
  ? path.resolve(process.env.REVIEW_DIR)
  : path.join(DECK_ROOT, "review");
const DIST_DIR = path.join(DECK_ROOT, "dist");
const SLIDES = 20;

const require = createRequire(
  path.resolve(DECK_ROOT, "../../tools/reveal/package.json")
);
const puppeteer = require("puppeteer-core");

const executablePath =
  process.env.CHROME_PATH || "/usr/bin/chromium";

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".webp")) return "image/webp";
  if (filePath.endsWith(".mp4")) return "video/mp4";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".jpg")) return "image/jpeg";
  if (filePath.endsWith(".woff2")) return "font/woff2";
  return "application/octet-stream";
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0])
        .replace(/^\//, "")
        .replace(/\.\./g, "") || "index.html";
      const filePath = path.join(rootDir, rel);
      if (
        !filePath.startsWith(rootDir) ||
        !fs.existsSync(filePath) ||
        fs.statSync(filePath).isDirectory()
      ) {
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

const { server, baseUrl } = await startStaticServer(DIST_DIR);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
await page.goto(`${baseUrl}index.html`, {
  waitUntil: "networkidle0",
  timeout: 120000,
});
await page.waitForFunction(
  () => typeof Reveal !== "undefined" && Reveal.getTotalSlides() >= 1
);
for (let i = 0; i < SLIDES; i++) {
  await page.evaluate((idx) => Reveal.slide(idx), i);
  await new Promise((r) => setTimeout(r, 600));
  const out = path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`);
  await page.screenshot({ path: out, type: "png" });
  console.log("wrote", out);
}
await browser.close();
server.close();