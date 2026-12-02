import { chromium } from "playwright";

const GL = ["--no-sandbox", "--use-angle=swiftshader", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"];

async function main() {
  const browser = await chromium.launch({ headless: true, args: GL });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await page.goto("https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/?flood=0", {
    waitUntil: "networkidle",
    timeout: 180000,
  });
  await page.waitForTimeout(3500);
  await page.evaluate(() => {
    const map = window.__mompoxMap;
    const ctl = window.__mompoxMapCtl;
    ctl?.stopRotate?.();
    if (window.__mompoxOrbitTimer) clearInterval(window.__mompoxOrbitTimer);
    ctl?.flyMagdalena?.();
  });
  await page.waitForTimeout(3500);
  const base = await page.evaluate(() => {
    const map = window.__mompoxMap;
    map.stop?.();
    window.__twinBase = { b: map.getBearing(), p: map.getPitch(), z: map.getZoom() };
    return window.__twinBase;
  });
  console.log("base", base);
  for (const t of [0, 0.33, 0.66]) {
    const r = await page.evaluate((tNorm) => {
      const map = window.__mompoxMap;
      const ctl = window.__mompoxMapCtl;
      const base = window.__twinBase;
      const target = base.b + tNorm * 360;
      map.jumpTo({ bearing: target, pitch: 60, zoom: base.z });
      map.stop();
      const lv = tNorm < 0.15 ? 0 : tNorm < 0.5 ? 2 : tNorm < 0.85 ? 2 : 0;
      ctl.setFloodLevel(lv);
      return {
        target: Math.round(target * 10) / 10,
        actual: Math.round(map.getBearing() * 10) / 10,
        diff: Math.abs(map.getBearing() - target),
        filter: map.getFilter("flood-water-fill"),
        lv,
      };
    }, t);
    console.log("t", t, JSON.stringify(r));
    await page.screenshot({ path: `/tmp/mompox-test-${String(t).replace(".", "")}.png` });
  }
  await browser.close();
}

await main();