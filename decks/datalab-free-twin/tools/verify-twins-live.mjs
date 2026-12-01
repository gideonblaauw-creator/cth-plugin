#!/usr/bin/env node
/**
 * Smoke-check live /twins/* on datalab.cleantechhub.net (map + capture bar).
 * Requires: npm install playwright (in this tools/ dir).
 */
import { chromium } from "playwright";

const BASE = process.env.CTH_TWIN_BASE || "https://datalab.cleantechhub.net";
const OUT = process.env.CTH_ARTIFACTS || "/opt/cursor/artifacts";
const errors = [];

async function run() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.on("pageerror", (e) => errors.push(`bolivar pageerror: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(`bolivar console: ${m.text()}`);
  });

  await page.goto(`${BASE}/twins/bolivar/`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForFunction(() => window.__BOLIVAR_TWIN__?.map, { timeout: 25000 });
  const bolivar = await page.evaluate(() => ({
    map: !!window.__BOLIVAR_TWIN__?.map,
    pilot: !!document.querySelector('[data-open-capture="pilot"]'),
    layers: document.querySelectorAll("#layer-panel label, #layer-panel input[type=checkbox]").length,
  }));
  console.log("bolivar", bolivar);
  await page.screenshot({ path: `${OUT}/twin-bolivar-fixed.png` });
  await page.click('button[data-open-capture="pilot"]');
  await page.waitForSelector("#capture-pilot[open]", { timeout: 8000 });
  await page.screenshot({ path: `${OUT}/twin-pilot-form-live.png` });

  const mp = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  mp.on("pageerror", (e) => errors.push(`mompox pageerror: ${e.message}`));
  mp.on("console", (m) => {
    if (m.type() === "error") errors.push(`mompox console: ${m.text()}`);
  });
  await mp.goto(`${BASE}/twins/mompox/#mapa`, { waitUntil: "networkidle", timeout: 60000 });
  await mp.waitForFunction(() => window.__MOMPOX_LIVING_LAB__?.map, { timeout: 30000 });
  const mompox = await mp.evaluate(() => ({
    map: !!window.__MOMPOX_LIVING_LAB__?.map,
    pilot: !!document.querySelector('[data-open-capture="pilot"]'),
  }));
  console.log("mompox", mompox);
  await mp.screenshot({ path: `${OUT}/twin-mompox-fixed.png` });

  await browser.close();
  console.log("errors:", errors.length ? errors.join("\n") : "none");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
