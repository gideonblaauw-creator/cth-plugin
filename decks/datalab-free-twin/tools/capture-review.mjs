#!/usr/bin/env node
/**
 * Review screenshots: wait for map + capture UI before PNG.
 */
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = process.env.CTH_ARTIFACTS || "/opt/cursor/artifacts";
const BASE = process.env.CTH_TWIN_BASE || "http://127.0.0.1:8877";

async function waitBolivar(page) {
  await page.goto(`${BASE}/territories/bolivar/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__BOLIVAR_TWIN__?.map, { timeout: 20000 }).catch(() => null);
  await page.waitForFunction(
    () =>
      window.__BOLIVAR_MAP_READY__ &&
      (document.querySelectorAll(".leaflet-tile-loaded").length > 0 ||
        document.querySelector(".leaflet-overlay-pane svg path") ||
        document.querySelector(".leaflet-overlay-pane canvas")),
    { timeout: 30000 }
  );
  await page.waitForTimeout(1500);
}

async function waitMompox(page) {
  await page.goto(`${BASE}/territories/mompox/#mapa`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__MOMPOX_LIVING_LAB__?.map, { timeout: 25000 }).catch(() => null);
  await page.waitForFunction(
    () =>
      window.__MOMPOX_MAP_READY__ &&
      document.querySelectorAll(".leaflet-tile-loaded, .leaflet-overlay-pane canvas").length > 0,
    { timeout: 30000 }
  );
  await page.waitForTimeout(2000);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => console.error("PAGEERROR", e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") console.error("CONSOLE", msg.text());
  });

  await waitBolivar(page);
  await page.screenshot({ path: path.join(OUT, "twin-bolivar.png"), fullPage: false });
  console.log("wrote bolivar");

  await page.click('button[data-open-capture="pilot"]');
  await page.waitForSelector("#capture-pilot[open]", { timeout: 5000 });
  await page.screenshot({ path: path.join(OUT, "twin-pilot-form.png") });
  console.log("wrote pilot form");
  await page.keyboard.press("Escape");

  await page.click('button[data-open-capture="report"]');
  await page.waitForSelector("#capture-report[open]", { timeout: 5000 });
  await page.screenshot({ path: path.join(OUT, "twin-report-modal.png") });
  console.log("wrote report modal");
  await page.keyboard.press("Escape");

  await waitMompox(page);
  await page.screenshot({ path: path.join(OUT, "twin-mompox.png") });
  console.log("wrote mompox");

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const mp = await mobile.newPage();
  mp.on("pageerror", (e) => console.error("MOBILE ERR", e.message));
  await mp.goto(`${BASE}/territories/bolivar/`, { waitUntil: "networkidle" });
  await mp.waitForFunction(() => window.__BOLIVAR_TWIN__?.map, { timeout: 20000 }).catch(() => null);
  await mp.waitForTimeout(2500);
  await mp.screenshot({ path: path.join(OUT, "twin-bolivar-mobile-390.png"), fullPage: false });

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});