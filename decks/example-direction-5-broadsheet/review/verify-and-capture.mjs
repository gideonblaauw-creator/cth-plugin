#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { chromium } from "playwright";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const VIEWPORT = { width: 1920, height: 1080 };
const EDITIONS = 10;
const ARTIFACTS = "/opt/cursor/artifacts";

function mime(p) {
  if (p.endsWith(".html")) return "text/html";
  if (p.endsWith(".css")) return "text/css";
  if (p.endsWith(".js")) return "application/javascript";
  if (p.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

function serve(root) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const fp = path.join(root, safe);
      if (!fp.startsWith(root) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      res.setHeader("Content-Type", mime(fp));
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}/` });
    });
  });
}

function rectsOverlap(a, b, gap = 1) {
  return (
    a.right > b.left + gap &&
    a.left < b.right - gap &&
    a.bottom > b.top + gap &&
    a.top < b.bottom - gap
  );
}

const EN_LEAK_PATTERNS = [
  /\bEdition\b/i,
  /\bFront page\b/i,
  /\bWhat is REIN\b/i,
  /\bVerified\b/i,
  /\bMobilised\b/i,
  /\bRoom\b/i,
  /\bReader\b/i,
  /\bPrev\b/i,
  /\bNext\b/i,
  /\bMargin note\b/i,
  /\bVentures\b/i,
  /\bCLP Apps\b/i,
  /\bOpen dispatch\b/i,
  /\bThe biggest cohort\b/i,
  /\bbusiest call\b/i,
];

async function assertNoHudOverlap(page) {
  const hudTop = await page.locator("#hud-top").boundingBox();
  const hudBottom = await page.locator("#hud-bottom").boundingBox();
  const viewport = await page.locator("#viewport").boundingBox();
  if (!hudTop || !hudBottom || !viewport) throw new Error("missing layout boxes for overlap check");
  if (rectsOverlap(hudTop, viewport) || rectsOverlap(hudBottom, viewport)) {
    throw new Error(
      `HUD overlaps room viewport content: topHud=${JSON.stringify(hudTop)} viewport=${JSON.stringify(viewport)} bottomHud=${JSON.stringify(hudBottom)}`
    );
  }
  if (viewport.top < hudTop.bottom - 1) throw new Error("viewport under top HUD");
  if (viewport.bottom > hudBottom.top + 1) throw new Error("viewport under bottom HUD");
}

async function waitFlatCapture(page) {
  await page.waitForFunction(() => window.__broadsheet?.isCaptureFlat?.());
}

async function captureEdition(page, n, outPath) {
  await page.evaluate(
    (num) => window.__broadsheet.goEdition(num, { force: true }),
    n
  );
  await waitFlatCapture(page);
  await assertNoHudOverlap(page);
  const flat = await page.evaluate(() => {
    const active = document.querySelector(".edition.is-active");
    if (!active) return false;
    const t = getComputedStyle(active).transform;
    return t === "none" || t === "matrix(1, 0, 0, 1, 0, 0)";
  });
  if (!flat) throw new Error(`edition ${n} not flat at capture time`);
  await page.screenshot({ path: outPath, fullPage: false });
}

const fitFrame = (p) => sharp(p).resize(960, 540, { fit: "fill" }).png().toBuffer();

const still = process.env.STILL === "1";

async function main() {
  const { server, base } = await serve(DECK);
  const browser = await chromium.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const errors = [];
  const failedReq = [];
  try {
    const context = await browser.newContext({ viewport: VIEWPORT });
    const page = await context.newPage();
    page.on("pageerror", (e) => errors.push(String(e)));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", (res) => {
      const u = res.url();
      if (u.startsWith(base) && res.status() === 404) failedReq.push(u);
    });

    await page.goto(`${base}index.html?still=1`, { waitUntil: "networkidle", timeout: 120000 });
    await page.waitForFunction(() => document.documentElement.dataset.broadsheetReady === "1");

    for (let i = 1; i <= EDITIONS; i += 1) {
      await captureEdition(page, i, path.join(REVIEW, `slide-${String(i).padStart(2, "0")}.png`));
    }

    await page.evaluate(() => window.__broadsheet.goEdition(6));
    await page.evaluate(() => window.__broadsheet.setClassifiedSort("clp"));
    await page.waitForFunction(() => /peru|perú/i.test(window.__broadsheet.firstClassifiedHub()));
    const order = await page.locator(".classifieds-list .hub-row strong").allTextContents();
    if (!order[0]?.match(/peru|perú/i)) {
      throw new Error(`CLP sort failed: first hub is ${order[0]}`);
    }
    await page.evaluate(() => window.__broadsheet.expandHub("peru"));
    await page.waitForSelector('.classifieds-list li[data-hub="peru"] .hub-dispatch.is-open', {
      state: "visible",
    });
    await page.locator('.classifieds-toolbar button[data-sort="clp"]').click();
    const afterClickSort = await page.evaluate(() => window.__broadsheet.firstClassifiedHub());
    if (!afterClickSort.match(/peru|perú/i)) {
      throw new Error("classifieds toolbar CLP sort button did not keep Peru first");
    }

    await page.evaluate(() => {
      window.__broadsheet.goEdition(4);
      document.querySelector("#edition-4 [data-footnote=\"3\"]").click();
    });
    await page.waitForSelector("#source-drawer.is-open");
    const drawerEn = await page.locator("#drawer-title").textContent();
    if (!drawerEn.toLowerCase().includes("capital")) {
      throw new Error("footnote drawer EN title unexpected");
    }
    await page.locator('.lang-toggle button[data-lang="es"]').click();
    await page.waitForTimeout(150);
    const drawerEs = await page.locator("#drawer-title").textContent();
    if (!drawerEs.toLowerCase().includes("capital movilizado")) {
      throw new Error("footnote drawer did not translate to ES while open");
    }

    for (let i = 1; i <= EDITIONS; i += 1) {
      await page.evaluate((num) => window.__broadsheet.goEdition(num), i);
      await page.waitForTimeout(120);
      const text = await page.locator(".edition.is-active").innerText();
      for (const pat of EN_LEAK_PATTERNS) {
        if (pat.test(text)) {
          throw new Error(`English leak on edition ${i} in ES mode: ${pat}`);
        }
      }
      const hud =
        (await page.locator("#hud-top").innerText()) +
        "\n" +
        (await page.locator("#hud-bottom").innerText());
      for (const pat of EN_LEAK_PATTERNS) {
        if (pat.test(hud)) {
          throw new Error(`English leak in HUD at edition ${i}: ${pat}`);
        }
      }
    }

    if (errors.length) throw new Error(`console/page errors: ${errors.join(" | ")}`);
    if (failedReq.length) throw new Error(`404 assets: ${failedReq.join(", ")}`);

    const collageParts = [];
    const front = path.join(REVIEW, "slide-01.png");
    await page.evaluate(() => window.__broadsheet.goEdition(6, { force: true }));
    await waitFlatCapture(page);
    await page.evaluate(() => {
      window.__broadsheet.setClassifiedSort("ventures");
      window.__broadsheet.expandHub("colombia");
    });
    await page.waitForSelector('.classifieds-list li[data-hub="colombia"] .hub-dispatch.is-open');
    const classifiedsShot = path.join(REVIEW, "_classifieds.png");
    await page.screenshot({ path: classifiedsShot, fullPage: false });

    await page.evaluate(() => {
      window.__broadsheet.goEdition(4, { force: true });
      document.querySelector('.lang-toggle button[data-lang="en"]').click();
      document.querySelector("#edition-4 [data-footnote=\"3\"]").click();
    });
    await page.waitForSelector("#source-drawer.is-open");
    await waitFlatCapture(page);
    const drawerEnShot = path.join(REVIEW, "_drawer-en.png");
    await page.screenshot({ path: drawerEnShot, fullPage: false });

    await page.locator('.lang-toggle button[data-lang="es"]').click();
    await page.waitForFunction(
      () => /capital movilizado/i.test(document.querySelector("#drawer-title")?.textContent || "")
    );
    const drawerEsShot = path.join(REVIEW, "_drawer-es.png");
    await page.screenshot({ path: drawerEsShot, fullPage: false });

    const panelW = 960;
    const panelH = 540;
    await sharp({
      create: {
        width: panelW * 2,
        height: panelH * 2,
        channels: 3,
        background: "#f5f1e8",
      },
    })
      .composite([
        { input: await fitFrame(front), left: 0, top: 0 },
        { input: await fitFrame(classifiedsShot), left: panelW, top: 0 },
        { input: await fitFrame(drawerEnShot), left: 0, top: panelH },
        { input: await fitFrame(drawerEsShot), left: panelW, top: panelH },
      ])
      .png()
      .toFile(path.join(REVIEW, "interactive-proof.png"));

    const thumbs = [];
    for (let i = 1; i <= EDITIONS; i += 1) {
      thumbs.push({ input: await sharp(path.join(REVIEW, `slide-${String(i).padStart(2, "0")}.png`)).resize(768, 432, { fit: "cover" }).png().toBuffer() });
    }
    const sheetW = 768 * 2;
    const sheetH = 432 * 5;
    const composites = thumbs.map((t, idx) => ({
      input: t.input,
      left: (idx % 2) * 768,
      top: Math.floor(idx / 2) * 432,
    }));
    await sharp({
      create: { width: sheetW, height: sheetH, channels: 3, background: "#ece6d6" },
    })
      .composite(composites)
      .png()
      .toFile(path.join(REVIEW, "contact-sheet.png"));

    fs.mkdirSync(ARTIFACTS, { recursive: true });
    fs.copyFileSync(path.join(REVIEW, "contact-sheet.png"), path.join(ARTIFACTS, "contact-sheet.png"));
    fs.copyFileSync(path.join(REVIEW, "interactive-proof.png"), path.join(ARTIFACTS, "interactive-proof.png"));

    await context.close();
    await browser.close();
    server.close();
    console.log("verify-and-capture: PASS");
  } catch (e) {
    await browser.close().catch(() => {});
    server.close();
    throw e;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});