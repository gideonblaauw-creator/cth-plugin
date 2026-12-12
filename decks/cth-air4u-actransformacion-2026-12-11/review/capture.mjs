#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { execSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const DIST_DIR = path.join(DECK_ROOT, "dist");
const SLIDES = 12;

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
  if (filePath.endsWith(".svg")) return "image/svg+xml";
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

const { server, baseUrl } = await startStaticServer(DIST_DIR);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
  await page.goto(`${baseUrl}index.html`, { waitUntil: "networkidle0", timeout: 120000 });
  await page.waitForFunction(() => typeof Reveal !== "undefined", { timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500));
  const total = await page.evaluate(() => Reveal.getTotalSlides());
  if (total < SLIDES) {
    console.error(`error: expected ${SLIDES} slides, got ${total}`);
    process.exit(2);
  }

  const files = [];
  for (let i = 0; i < SLIDES; i++) {
    await page.evaluate((idx) => {
      Reveal.slide(idx);
      document.querySelectorAll(".fragment").forEach((f) => f.classList.add("visible"));
    }, i);
    await new Promise((r) => setTimeout(r, 600));
    const out = path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`);
    await page.screenshot({ path: out, type: "png" });
    files.push(out);
  }

  const hashes = files.map((f) =>
    execSync(`md5sum "${f}"`, { encoding: "utf8" }).trim().split(/\s+/)[0]
  );
  if (new Set(hashes).size !== SLIDES) {
    console.error("error: duplicate slide screenshots");
    process.exit(2);
  }
  fs.writeFileSync(
    path.join(REVIEW, "hashes.txt"),
    files.map((f, i) => `${hashes[i]}  ${path.basename(f)}`).join("\n") + "\n"
  );
  console.log("capture ok:", files.length, "slides");
} finally {
  await browser.close();
  server.close();
}