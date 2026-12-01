import { chromium } from "playwright";
import { PLOME_PIXEL_CHECK } from "./lib/browser-frame.js";

const GL = ["--no-sandbox", "--use-angle=swiftshader", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"];

async function main() {
  const browser = await chromium.launch({ headless: true, args: GL });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await page.addInitScript(() => {
    const ml = window.maplibregl;
    if (!ml || ml.__cthHooked) return;
    const Orig = ml.Map;
    ml.Map = function (...args) {
      const m = new Orig(...args);
      window.__cthTwinMap = m;
      return m;
    };
    ml.__cthHooked = true;
  });
  await page.goto(
    "https://datalab.cleantechhub.net/app/#/lab/constructora-bolivar/gemelo-aire",
    { waitUntil: "networkidle", timeout: 180000 }
  );
  await page.waitForTimeout(4500);
  await page.click("#blab-gemelo-btn-fly", { noWaitAfter: true });
  await page.waitForTimeout(3500);
  await page.evaluate(() => {
    window.__bolivarGemelo?.enablePlume?.(true);
    const plume = document.querySelector("#blab-gemelo-ly-plume");
    if (plume && !plume.checked) plume.click();
  });
  await page.waitForTimeout(2000);
  const check = await page.evaluate(PLOME_PIXEL_CHECK);
  console.log(check);
  await browser.close();
}

await main();