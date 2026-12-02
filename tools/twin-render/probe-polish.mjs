import { chromium } from "playwright";

const GL = ["--no-sandbox", "--use-angle=swiftshader", "--use-gl=swiftshader", "--enable-unsafe-swiftshader"];

async function bolivar() {
  const browser = await chromium.launch({ headless: true, args: GL });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await page.addInitScript(() => {
    const hook = () => {
      const ml = window.maplibregl;
      if (!ml || ml.__cthHooked || !ml.Map) return;
      const O = ml.Map;
      ml.Map = function (...a) {
        const m = new O(...a);
        window.__cthTwinMap = m;
        return m;
      };
      ml.__cthHooked = true;
    };
    hook();
    setInterval(hook, 50);
  });
  await page.goto(
    "https://datalab.cleantechhub.net/app/#/lab/constructora-bolivar/gemelo-aire",
    { waitUntil: "networkidle", timeout: 180000 }
  );
  await page.waitForTimeout(4500);
  await page.click("#blab-gemelo-btn-fly", { noWaitAfter: true });
  await page.waitForTimeout(1200);
  await page.click("#blab-gemelo-btn-fly-close", { noWaitAfter: true });
  await page.waitForTimeout(2500);
  await page.evaluate(() => {
    window.__bolivarGemelo?.enablePlume?.();
  });
  await page.waitForTimeout(1500);
  const r = await page.evaluate(() => {
    const m = window.__cthTwinMap;
    const c = m.getCenter();
    const layers = m.getStyle().layers.filter((l) => l.id.startsWith("plume"));
    const paint = layers.slice(0, 3).map((l) => ({
      id: l.id,
      color: m.getPaintProperty(l.id, "fill-extrusion-color"),
      op: m.getPaintProperty(l.id, "fill-extrusion-opacity"),
    }));
    return { center: c, zoom: m.getZoom(), pitch: m.getPitch(), bearing: m.getBearing(), paint };
  });
  console.log("bolivar", JSON.stringify(r, null, 2));
  await browser.close();
}

async function mompox() {
  const browser = await chromium.launch({ headless: true, args: GL });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  await page.goto("https://datalab.cleantechhub.net/pilot/mompox/gemelo-3d/?flood=0", {
    waitUntil: "networkidle",
    timeout: 180000,
  });
  await page.waitForTimeout(3500);
  await page.evaluate(() => {
    window.__mompoxMapCtl?.flyMagdalena?.();
  });
  await page.waitForTimeout(3500);
  const r = await page.evaluate(() => {
    const m = window.__mompoxMap;
    const ctl = window.__mompoxMapCtl;
    ctl.setFloodLevel(2);
    return {
      center: m.getCenter(),
      zoom: m.getZoom(),
      pitch: m.getPitch(),
      fillColor: m.getPaintProperty("flood-water-fill", "fill-color"),
      fillOp: m.getPaintProperty("flood-water-fill", "fill-opacity"),
    };
  });
  console.log("mompox", JSON.stringify(r, null, 2));
  await browser.close();
}

await bolivar();
await mompox();