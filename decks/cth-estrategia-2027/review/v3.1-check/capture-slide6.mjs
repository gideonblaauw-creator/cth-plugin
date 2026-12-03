#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = __dirname;
const DECK_ROOT = path.resolve(__dirname, "../..");
const DIST = path.join(DECK_ROOT, "dist");
const require = createRequire(
  path.resolve(DECK_ROOT, "../../tools/reveal/package.json")
);
const puppeteer = require("puppeteer-core");
const chrome = process.env.CHROME_PATH || "/usr/bin/google-chrome-stable";

function startServer(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const fp = path.join(root, rel);
      if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        res.end();
        return;
      }
      const ct = {
        ".html": "text/html",
        ".css": "text/css",
        ".js": "application/javascript",
        ".webp": "image/webp",
        ".png": "image/png",
        ".woff2": "font/woff2",
      }[path.extname(fp)] || "application/octet-stream";
      res.setHeader("Content-Type", ct);
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () =>
      resolve({ server, url: `http://127.0.0.1:${server.address().port}/` })
    );
  });
}

const { server, url } = await startServer(DIST);
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
const logs = [];
page.on("console", (m) => {
  if (m.type() === "error") logs.push(m.text());
});
page.on("pageerror", (e) => logs.push(String(e)));

await page.goto(`${url}index.html`, { waitUntil: "networkidle0", timeout: 120000 });
await page.waitForFunction(() => typeof Reveal !== "undefined");

const SLIDE6 = 5;

async function slide6Shot(name, action) {
  await page.evaluate((i) => Reveal.slide(i), SLIDE6);
  await new Promise((r) => setTimeout(r, 800));
  if (action) await action(page);
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, name), type: "png" });
}

await slide6Shot("slide06-datathon-default.png");
await slide6Shot("slide06-datathon-venue.png", (p) =>
  p.click('[data-datathon-view="venue"]')
);
await slide6Shot("slide06-datathon-landing.png", (p) =>
  p.click('[data-datathon-view="landing"]')
);
await slide6Shot("slide06-clp26-photo.png", async (p) => {
  await p.click('[data-prog-event="clp26"]');
});
await slide6Shot("slide06-clp26-results.png", async (p) => {
  await p.click('[data-prog-event="clp26"]');
  await p.click('[data-clp-view="results"]');
});

const footerGap = await page.evaluate(() => {
  const credit = document.getElementById("prog-event-credit");
  const source = document.querySelector("#slide-programs-events .cth-source");
  const foot = document.querySelector("#slide-programs-events .fp-foot");
  function box(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, h: r.height };
  }
  const c = box(credit);
  const s = box(source);
  const f = box(foot);
  const overlap = (a, b) => a && b && !(a.bottom <= b.top || a.top >= b.bottom);
  return {
    credit: c,
    source: s,
    foot: f,
    credit_source_overlap: overlap(c, s),
    source_foot_overlap: overlap(s, f),
    credit_foot_overlap: overlap(c, f),
    gap_source_to_foot: s && f ? f.top - s.bottom : null,
    gap_credit_to_source: c && s ? s.top - c.bottom : null,
    scrimOpacity: getComputedStyle(
      document.querySelector("#slide-programs-events .fp-event-bg__scrim")
    ).backgroundColor,
    totalSlides: Reveal.getTotalSlides(),
    pendienteCount: document.querySelectorAll("#slide-programs-events [PENDIENTE], #slide-programs-events strong").length,
  };
});

// Sort table test on CLP results
await page.evaluate((i) => Reveal.slide(i), SLIDE6);
await page.click('[data-prog-event="clp26"]');
await page.click('[data-clp-view="results"]');
await new Promise((r) => setTimeout(r, 400));
const rowsBefore = await page.$$eval("#clp-results-table tbody tr", (trs) =>
  trs.map((tr) => tr.cells[0]?.textContent)
);
await page.click('#clp-results-table [data-sort="stage"]');
await new Promise((r) => setTimeout(r, 300));
const rowsAfter = await page.$$eval("#clp-results-table tbody tr", (trs) =>
  trs.map((tr) => tr.cells[0]?.textContent)
);
const sortChanged = JSON.stringify(rowsBefore) !== JSON.stringify(rowsAfter);

// Radar + sliders spot-check
await page.evaluate((i) => Reveal.slide(i), 12);
await new Promise((r) => setTimeout(r, 500));
await page.screenshot({ path: path.join(OUT, "spot-radar-revenue.png"), type: "png" });
await page.click('[data-radar-mode="equal"]');
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: path.join(OUT, "spot-radar-equal.png"), type: "png" });

await page.evaluate((i) => Reveal.slide(i), 13);
const sliderVals = await page.evaluate(() => {
  const p = document.getElementById("slider-programs");
  const s = document.getElementById("slider-sandbox");
  const total = document.getElementById("scenario-total");
  return {
    programs: p?.value,
    sandbox: s?.value,
    totalText: total?.textContent?.trim(),
  };
});

const videoAutoplay = await page.evaluate(() =>
  [...document.querySelectorAll("video")].map((v) => ({
    src: v.currentSrc || v.src,
    autoplay: v.autoplay,
    paused: v.paused,
  }))
);

const report = {
  footerGap,
  clpSortChanged: sortChanged,
  rowsBefore,
  rowsAfter,
  sliderVals,
  videoAutoplay,
  consoleErrors: logs,
  totalSlides: await page.evaluate(() => Reveal.getTotalSlides()),
};

fs.writeFileSync(path.join(OUT, "metrics.json"), JSON.stringify(report, null, 2));

await browser.close();
server.close();
console.log(JSON.stringify(report, null, 2));