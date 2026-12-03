#!/usr/bin/env node
/** One-off proof frames for Impeccable tryout — 1280×720, ES locales only. */
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SHOTS = path.join(__dirname, "shots");
const CROPS = path.join(__dirname, "crops");
const BASE = process.env.CTH_TWIN_BASE || "http://127.0.0.1:8877";

async function waitBolivar(page) {
  await page.goto(`${BASE}/territories/bolivar/`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__BOLIVAR_TWIN__?.map, { timeout: 25000 }).catch(() => null);
  await page.waitForTimeout(2500);
}

async function waitMompoxMap(page) {
  await page.goto(`${BASE}/territories/mompox/#mapa`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__MOMPOX_LIVING_LAB__?.map, { timeout: 25000 }).catch(() => null);
  await page.waitForTimeout(2500);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
  const page = await ctx.newPage();

  const shots = [
    { file: "es-01-bolivar-home.png", fn: async () => waitBolivar(page) },
    {
      file: "es-02-mompox-mapa.png",
      fn: async () => waitMompoxMap(page),
    },
    {
      file: "es-03-mompox-simulacion.png",
      fn: async () => {
        await waitMompoxMap(page);
        await page.click('#tab-simulacion');
        await page.waitForTimeout(2000);
      },
    },
    {
      file: "es-04-mompox-gemelo3d.png",
      fn: async () => {
        await page.goto(`${BASE}/territories/mompox/gemelo-3d/`, { waitUntil: "networkidle" });
        await page.waitForTimeout(3500);
      },
    },
    {
      file: "es-05-mompox-capture-pilot.png",
      fn: async () => {
        await waitMompoxMap(page);
        await page.click('button[data-open-capture="pilot"]');
        await page.waitForSelector("#capture-pilot[open]", { timeout: 8000 });
      },
    },
    {
      file: "es-06-mompox-capture-report.png",
      fn: async () => {
        await page.keyboard.press("Escape");
        await page.click('button[data-open-capture="report"]');
        await page.waitForSelector("#capture-report[open]", { timeout: 8000 });
      },
    },
  ];

  for (const s of shots) {
    await s.fn();
    const out = path.join(SHOTS, s.file);
    await page.screenshot({ path: out, fullPage: false });
    console.log("wrote", s.file);
  }

  // Crops for REPORT evidence (viewport clips)
  await page.keyboard.press("Escape");
  await waitMompoxMap(page);
  const card = page.locator("#card-dossier");
  if (await card.count()) {
    await card.screenshot({ path: path.join(CROPS, "crop-mompox-side-tab-card-dossier.png") });
  }
  await waitBolivar(page);
  await page.locator(".dept-hero").screenshot({ path: path.join(CROPS, "crop-bolivar-hero-gradient.png") });
  await page.locator("p.hero-credit").screenshot({ path: path.join(CROPS, "crop-mompox-hero-credit-tiny.png") }).catch(() => null);

  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});