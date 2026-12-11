#!/usr/bin/env node
import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const SLIDES = 10;
const RED_HEX = /#(?:f00|ff0000|e11|dc3545|ef4444|b91c1c)/i;

function serve(dir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const fp = path.join(dir, safe);
      if (!fp.startsWith(dir) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        return res.end("not found");
      }
      const types = { ".html": "text/html", ".css": "text/css", ".js": "application/javascript", ".json": "application/json" };
      res.setHeader("Content-Type", types[path.extname(fp)] || "application/octet-stream");
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

const { server, url } = await serve(DECK_ROOT);
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];

try {
  await page.goto(`${url}index.html`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.body.classList.contains("kpis-ready"));

  const slideClipped = await page.evaluate(() => {
    const slide = document.querySelector(".slide");
    if (!slide) return true;
    const r = slide.getBoundingClientRect();
    return r.left < -4 || r.right > window.innerWidth + 4;
  });
  if (slideClipped) errors.push("active slide clips outside 1920×1080");

  await page.click('[data-action="mode"]');
  await page.waitForTimeout(250);
  const readerOverflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  if (readerOverflow.sw > readerOverflow.cw + 1) {
    errors.push(`reader horizontal overflow ${readerOverflow.sw} > ${readerOverflow.cw}`);
  }
  await page.click('[data-action="mode"]');
  await page.waitForTimeout(200);

  const kpiZeros = await page.evaluate(() =>
    [...document.querySelectorAll(".kpi-val, .dossier-stat")].filter((el) => /^0+(\.0+)?$/.test(el.textContent.replace(/[^\d.]/g, ""))).map((el) => el.textContent)
  );
  if (kpiZeros.length) errors.push(`KPI zeros: ${kpiZeros.join(", ")}`);

  const chipBox = await page.locator(".src-chip").first().boundingBox();
  if (chipBox && (chipBox.width > 40 || Math.abs(chipBox.width - chipBox.height) > 4)) {
    errors.push(`src-chip stretched ${chipBox.width}x${chipBox.height}`);
  }

  const html = await page.content();
  if (RED_HEX.test(html)) errors.push("red hex detected in DOM");

  await page.evaluate(() => {
    document.querySelector(".slides-track").style.transform = "translateX(-200%)";
  });
  await page.waitForTimeout(300);
  await page.click('.src-chip[data-source="headline.capital_mobilised_usd_m"]');
  await page.waitForSelector("#source-drawer.open");
  const drawerOk = await page.evaluate(() => {
    const d = document.getElementById("source-drawer");
    return d.scrollWidth <= d.clientWidth + 1;
  });
  if (!drawerOk) errors.push("source-drawer wider than viewport");

  await page.evaluate(() => {
    document.querySelector(".slides-track").style.transform = "translateX(-500%)";
  });
  await page.waitForTimeout(300);
  for (const hub of ["colombia", "peru", "costa-rica"]) {
    await page.click(`.story-rail button[data-hub="${hub}"]`);
    const country = await page.textContent("#dossier-country");
    if (!country) errors.push(`dossier empty for ${hub}`);
  }

  await page.evaluate(() => {
    document.querySelector(".slides-track").style.transform = "translateX(-600%)";
  });
  await page.waitForTimeout(300);
  await page.click('.flip-toolbar button[data-view="reach"]');
  const order1 = await page.$$eval(".hub-flip-card h4", (els) => els.map((e) => e.textContent));
  await page.click('.flip-toolbar button[data-view="ventures"]');
  const order2 = await page.$$eval(".hub-flip-card h4", (els) => els.map((e) => e.textContent));
  if (JSON.stringify(order1) === JSON.stringify(order2)) errors.push("FLIP grid order unchanged");

  await page.evaluate(() => document.getElementById("source-drawer")?.classList.remove("open"));
  await page.click('[data-action="lang"]');
  await page.waitForTimeout(300);
  await page.evaluate(() => document.querySelector('.src-chip[data-source="headline.capital_mobilised_usd_m"]')?.click());
  await page.waitForTimeout(250);
  const drawerEs = await page.textContent("#drawer-title");
  const drawerEn = await page.textContent("#drawer-chapter");
  const drawerNote = await page.textContent("#drawer-verify");
  if (/Capital mobilised|Chapter 03 · Capital/i.test(`${drawerEs} ${drawerEn} ${drawerNote}`)) {
    errors.push("source drawer English leak in ES mode");
  }
  const subEs = await page.textContent("#brand-subtitle");
  if (!/Dirección 1 · Dossier Auditable/i.test(subEs || "")) errors.push("brand subtitle not translated to ES");

  const mixed = await page.evaluate(() => {
    const slides = [...document.querySelectorAll(".slide-inner")].map((el) => el.innerText).join("\n");
    const hasEnglish = /Five university hubs|Chapter 03 · Capital|The biggest cohort/i.test(slides);
    const hasSpanish = /Cinco hubs universitarios|Queremos que el programa|La cohorte más grande/i.test(slides);
    return hasEnglish && hasSpanish;
  });
  if (mixed) errors.push("bilingual leak after ES toggle");

  await page.click('[data-action="mode"]');
  await page.waitForTimeout(200);
  const readerSlides = await page.locator(".slide").count();
  if (readerSlides !== SLIDES) errors.push(`reader mode slide count ${readerSlides}`);

  await page.goto(`${url}index.html?rm=1`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.body.classList.contains("kpis-ready"));
  const fallback = await page.locator("#globe-host.is-fallback, #globe-host canvas").count();
  if (!fallback) errors.push("?rm globe fallback missing");

  await page.goto(`${url}index.html?still=1`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.body.classList.contains("kpis-ready"));
  if (!(await page.locator("body.still-mode").count())) errors.push("?still mode class missing");

  console.log(errors.length ? `FAIL:\n${errors.join("\n")}` : "PASS: all Playwright assertions ok");
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}