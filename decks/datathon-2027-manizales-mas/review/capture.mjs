#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = path.join(DECK_ROOT, "review");
const DIST_HTML = path.join(DECK_ROOT, "dist", "index.html");
const SLIDES = 12;

const require = createRequire(
  path.resolve(DECK_ROOT, "../../tools/reveal/package.json")
);
const puppeteer = require("puppeteer-core");

if (!fs.existsSync(DIST_HTML)) {
  console.error("Run tools/reveal/build.sh datathon-2027-manizales-mas first");
  process.exit(1);
}

const executablePath = process.env.CHROME_PATH || "/usr/bin/google-chrome-stable";
const DIST_DIR = path.dirname(DIST_HTML);

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".jpg")) return "image/jpeg";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  return "application/octet-stream";
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let rel = decodeURIComponent(req.url.split("?")[0]);
      if (rel === "/") rel = "/index.html";
      const filePath = path.join(DIST_DIR, rel.replace(/^\//, ""));
      if (!filePath.startsWith(DIST_DIR) || !fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { "Content-Type": contentType(filePath) });
      res.end(fs.readFileSync(filePath));
    });
    server.listen(0, "127.0.0.1", () => {
      const port = server.address().port;
      resolve({ server, base: `http://127.0.0.1:${port}/index.html` });
    });
  });
}

const PICK = [0, 2, 3, 8, 10, 11];

async function main() {
  fs.mkdirSync(REVIEW, { recursive: true });
  const { server, base } = await startServer();
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto(`${base}?decktape=1`, { waitUntil: "networkidle0" });
  for (const i of PICK) {
    await page.evaluate((n) => {
      // eslint-disable-next-line no-undef
      Reveal.slide(n);
    }, i);
    await new Promise((r) => setTimeout(r, 400));
    const out = path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`);
    await page.screenshot({ path: out });
    console.log("wrote", out);
  }
  await browser.close();
  server.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});