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

function footerMetrics() {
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
  };
}

const { server, url } = await startServer(DIST);
const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu"],
});
const page = await browser.newPage();
const logs = [];
page.on("console", (m) => {
  if (m.type() === "error") logs.push(m.text());
});
page.on("pageerror", (e) => logs.push(String(e)));

await page.goto(`${url}index.html`, { waitUntil: "networkidle0", timeout: 120000 });
await page.waitForFunction(() => typeof Reveal !== "undefined");

const SLIDE6 = 5;
const viewports = [
  { w: 1920, h: 1080, tag: "1920x1080" },
  { w: 1280, h: 720, tag: "1280x720" },
];
const footerByViewport = {};

async function slide6Shot(name, viewport, action) {
  await page.setViewport({ width: viewport.w, height: viewport.h });
  await page.evaluate((i) => Reveal.slide(i), SLIDE6);
  await new Promise((r) => setTimeout(r, 800));
  if (action) await action(page);
  await new Promise((r) => setTimeout(r, 500));
  await page.screenshot({ path: path.join(OUT, name), type: "png" });
}

for (const vp of viewports) {
  await slide6Shot(`slide06-default-${vp.tag}.png`, vp);
  footerByViewport[vp.tag] = await page.evaluate(footerMetrics);
  await slide6Shot(`slide06-venue-${vp.tag}.png`, vp, (p) =>
    p.click('[data-datathon-view="venue"]')
  );
  await slide6Shot(`slide06-landing-${vp.tag}.png`, vp, (p) =>
    p.click('[data-datathon-view="landing"]')
  );
}

await page.setViewport({ width: 1920, height: 1080 });
await slide6Shot("slide06-clp26-photo.png", { w: 1920, h: 1080 }, async (p) => {
  await p.click('[data-prog-event="clp26"]');
});
await slide6Shot("slide06-clp26-results.png", { w: 1920, h: 1080 }, async (p) => {
  await p.click('[data-prog-event="clp26"]');
  await p.click('[data-clp-view="results"]');
});

const logoSrc = await page.evaluate(() => {
  const img = document.querySelector("#slide-programs-events .fp-head__logo");
  return img ? img.getAttribute("src") : null;
});

const logoVisibility = await page.evaluate(() => {
  const img = document.querySelector("#slide-programs-events .fp-head__logo");
  if (!img) return null;
  const r = img.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.width = 40;
  canvas.height = 40;
  const ctx = canvas.getContext("2d");
  const sample = { x: Math.floor(r.left + r.width - 30), y: Math.floor(r.top + 20) };
  return { src: img.src, box: { w: r.width, h: r.height }, sample };
});

await page.evaluate((i) => Reveal.slide(i), SLIDE6);
const rowsBefore = await page.$$eval("#clp-results-table tbody tr", (trs) =>
  trs.map((tr) => tr.cells[0]?.textContent)
);
await page.click('[data-prog-event="clp26"]');
await page.click('[data-clp-view="results"]');
await new Promise((r) => setTimeout(r, 400));
await page.click('#clp-results-table [data-sort="stage"]');
await new Promise((r) => setTimeout(r, 300));
const rowsAfter = await page.$$eval("#clp-results-table tbody tr", (trs) =>
  trs.map((tr) => tr.cells[0]?.textContent)
);

const pendienteOnSlide6 = await page.evaluate(() => {
  const slide = document.getElementById("slide-programs-events");
  return (slide?.textContent || "").match(/\[PENDIENTE\]/g)?.length ?? 0;
});

const spotSlides = [1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
for (const i of spotSlides) {
  await page.evaluate((idx) => Reveal.slide(idx), i);
  await new Promise((r) => setTimeout(r, 350));
  const num = String(i + 1).padStart(2, "0");
  await page.screenshot({ path: path.join(OUT, `spot-slide-${num}.png`), type: "png" });
}

await page.evaluate((i) => Reveal.slide(i), 12);
await page.screenshot({ path: path.join(OUT, "spot-radar-revenue.png"), type: "png" });
await page.click('[data-radar-mode="equal"]');
await new Promise((r) => setTimeout(r, 400));
await page.screenshot({ path: path.join(OUT, "spot-radar-equal.png"), type: "png" });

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
  footerByViewport,
  logoSrc,
  logoVisibility,
  clpSortChanged: JSON.stringify(rowsBefore) !== JSON.stringify(rowsAfter),
  rowsBefore,
  rowsAfter,
  pendienteOnSlide6,
  sliderVals,
  videoAutoplay,
  consoleErrors: logs,
  totalSlides: await page.evaluate(() => Reveal.getTotalSlides()),
};

fs.writeFileSync(path.join(OUT, "metrics-recheck.json"), JSON.stringify(report, null, 2));

await browser.close();
server.close();
console.log(JSON.stringify(report, null, 2));