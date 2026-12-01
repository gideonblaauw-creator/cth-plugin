#!/usr/bin/env node
/** Fail if visible slide text in lang=en still contains Spanish markers (excludes .t-es and logo images). */
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const require = createRequire(path.resolve(DECK_ROOT, "../../tools/reveal/package.json"));
const puppeteer = require("puppeteer-core");
const executablePath =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome-stable", "/usr/bin/chromium"].find((p) => fs.existsSync(p));

const MARKERS =
  /\b(Fuente|Confidencial|Medir|Polvo|quejas|vecinos|gemelo aire|Abrir|Descargar|Semanas|Informes|Instalación|Propuesta|Calendario|Recorrido|Valor|piloto|obra)\b/i;

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const filePath = path.join(rootDir, safe);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath)) {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      res.setHeader("Content-Type", "text/html");
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

const { server, baseUrl } = await startStaticServer(DECK_ROOT);
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.goto(`${baseUrl}index.html?decktape=1&lang=en#/`, { waitUntil: "networkidle0", timeout: 120000 });
await page.waitForFunction(() => typeof Reveal !== "undefined" && Reveal.isReady());
const hits = await page.evaluate((reSource) => {
  const re = new RegExp(reSource, "i");
  const slides = document.querySelector(".slides");
  if (!slides) return [];
  const found = [];
  slides.querySelectorAll("*").forEach((el) => {
    if (el.closest(".t-es")) return;
    if (el.tagName === "SCRIPT" || el.tagName === "STYLE") return;
    const text = (el.childNodes.length === 1 && el.childNodes[0].nodeType === 3
      ? el.textContent
      : ""
    ).trim();
    if (!text || text.length < 4) return;
    if (re.test(text)) found.push(text.slice(0, 120));
  });
  return [...new Set(found)];
}, MARKERS.source);
await browser.close();
server.close();
if (hits.length) {
  console.error("EN visible Spanish markers:", hits);
  process.exit(1);
}
console.log("EN visible-text check: OK (no Spanish markers outside .t-es)");