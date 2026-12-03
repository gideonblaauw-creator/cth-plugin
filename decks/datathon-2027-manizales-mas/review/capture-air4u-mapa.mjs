#!/usr/bin/env node
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { execSync } from "child_process";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK = path.resolve(__dirname, "..");
const REPO = path.resolve(DECK, "../..");
const OUT = path.join(DECK, "assets/img/air4u-mapa.jpg");
const TMP = "/tmp/air4u-map-capture";

fs.mkdirSync(path.join(DECK, "assets/img"), { recursive: true });
fs.mkdirSync(TMP, { recursive: true });
const html = execSync(
  "git show origin/cursor/air4u-living-lab-map:decks/air4u-living-lab-map/index.html",
  { cwd: REPO },
).toString();
fs.writeFileSync(path.join(TMP, "index.html"), html);

const require = createRequire(
  path.resolve(DECK, "../../tools/reveal/package.json"),
);
const puppeteer = require("puppeteer");
const executablePath =
  process.env.CHROME_PATH || "/usr/bin/google-chrome-stable";

const server = http.createServer((req, res) => {
  const p =
    req.url === "/" || req.url?.startsWith("/index")
      ? path.join(TMP, "index.html")
      : path.join(TMP, req.url || "");
  if (!fs.existsSync(p)) {
    res.writeHead(404);
    res.end();
    return;
  }
  res.writeHead(200, { "Content-Type": "text/html" });
  fs.createReadStream(p).pipe(res);
});

async function main() {
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1400, height: 900 });
  const port = server.address().port;
  await page.goto(`http://127.0.0.1:${port}/`, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await page.waitForFunction(
    () => window.CTH && window.CTH.map && document.querySelector(".leaflet-tile-loaded"),
    { timeout: 90000 },
  );
  await page.evaluate(() => {
    document.querySelector("header").style.display = "none";
    document.getElementById("ruleBanner").style.display = "none";
    document.querySelector("aside.left").style.display = "none";
    document.querySelector("aside.right").style.display = "none";
    document.querySelector(".envleg").style.display = "none";
    document.querySelector(".scaleleg").style.display = "none";
    document.querySelector(".databand").style.display = "none";
    document.querySelector(".shapes").style.display = "none";
    const st = window.CTH.state;
    st.layers = { L1: true, L2: false, L3: false };
    st.sites.forEach((s) => {
      s.placed = false;
    });
    // drawMap is a page-global function from the demo script
    // eslint-disable-next-line no-undef
    drawMap();
    window.CTH.map.invalidateSize();
  });
  await new Promise((r) => setTimeout(r, 2500));
  const mapEl = await page.$(".mapwrap");
  await mapEl.screenshot({ path: OUT, type: "jpeg", quality: 92 });
  await browser.close();
  server.close();
  console.log("wrote", OUT);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});