#!/usr/bin/env node
/**
 * Playwright QA @ 1920×1080 — Living Topographic Botanical Atlas
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createRequire } from "node:module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const ARTIFACTS = "/opt/cursor/artifacts";
const STOPS = 10;
const VIEWPORT = { width: 1920, height: 1080 };

const EN_LEAK_PATTERNS = [
  /\bPrevious\b/,
  /\bNext\b/,
  /\bReader\b/,
  /\bReset map\b/,
  /\bField-note evidence\b/,
  /\bCanonical source\b/,
  /\bClose\b/,
  /\bSTOP \d+/,
  /\bHEMISPHERE OVERVIEW\b/,
  /\bWhat is REIN\?\b/,
  /\buniversity hubs\b/i,
  /\bCapital mobilised\b/i,
  /\bgreen jobs\b/i,
  /\bincubation portfolio\b/i,
  /\bFree-flight\b/i,
  /\bMesoamerica corridor\b/i,
  /\bglobal expansion\b/i,
];

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

function startServer(rootDir) {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent((req.url || "/").split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const filePath = path.join(rootDir, safe);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      res.setHeader("Content-Type", contentType(filePath));
      fs.createReadStream(filePath).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}/` });
    });
  });
}

function normBox(box) {
  return {
    left: box.x,
    top: box.y,
    right: box.x + box.width,
    bottom: box.y + box.height,
  };
}

function boxesOverlap(a, b, pad = 2) {
  const A = normBox(a);
  const B = normBox(b);
  return !(
    A.right <= B.left + pad ||
    A.left >= B.right - pad ||
    A.bottom <= B.top + pad ||
    A.top >= B.bottom - pad
  );
}

async function assertNoHudOverlap(page) {
  const hud = await page.locator("#hud").boundingBox();
  if (!hud) throw new Error("HUD missing");
  for (let i = 0; i < STOPS; i++) {
    await page.evaluate((idx) => window.__ATLAS__.setStop(idx), i);
    await page.waitForTimeout(600);
    const panel = await page.locator(".stop-panel.active").boundingBox();
    if (panel && boxesOverlap(hud, panel)) {
      throw new Error(
        `HUD overlaps stop panel on stop ${i + 1} (hud=${JSON.stringify(hud)}, panel=${JSON.stringify(panel)})`
      );
    }
    const dossierLoc = page.locator("#field-dossier.visible");
    if (await dossierLoc.count()) {
      const dossier = await dossierLoc.boundingBox();
      if (dossier && boxesOverlap(hud, dossier)) {
        throw new Error(`HUD overlaps field dossier on stop ${i + 1}`);
      }
    }
  }
}

async function assertMapAndPins(page) {
  const land = await page.locator("#landmasses path").count();
  if (land < 3) throw new Error("Landmass paths not rendered");
  const contours = await page.locator("#contours ellipse").count();
  if (contours < 5) throw new Error("Contour lines missing");
  const pins = await page.locator(".hub-pin").count();
  if (pins !== 5) throw new Error(`Expected 5 hub pins, got ${pins}`);
  const pinBox = await page.locator(".hub-pin").first().boundingBox();
  const mapBox = await page.locator("#topo-svg").boundingBox();
  if (!pinBox || !mapBox) throw new Error("Map or pins not visible");
  if (
    pinBox.x < mapBox.x ||
    pinBox.y < mapBox.y ||
    pinBox.x + pinBox.width > mapBox.x + mapBox.width ||
    pinBox.y + pinBox.height > mapBox.y + mapBox.height
  ) {
    throw new Error("Hub pin outside map viewport");
  }
}

async function assertInteractivePin(page) {
  await page.evaluate(() => window.__ATLAS__.setStop(5));
  await page.waitForTimeout(700);
  const before = await page.evaluate(() => window.__ATLAS__.getMapTransform());
  await page.evaluate(() => window.__ATLAS__.selectHub("peru", true));
  await page.waitForTimeout(400);
  const after = await page.evaluate(() => window.__ATLAS__.getMapTransform());
  if (before === after) throw new Error("Hub pin click did not update camera transform");
  const dossierTitle = await page.locator("#dossier-title").textContent();
  if (!dossierTitle || !/Peru|Perú/i.test(dossierTitle)) {
    throw new Error("Field dossier did not activate for Peru pin");
  }
}

async function assertDrawerEs(page) {
  await page.evaluate(() => window.__ATLAS__.setLang("es"));
  await page.waitForTimeout(400);
  for (let i = 0; i < STOPS; i++) {
    await page.evaluate((idx) => window.__ATLAS__.setStop(idx), i);
    await page.waitForTimeout(350);
    const badge = page.locator(".stop-panel.active .source-badge").first();
    if (await badge.count()) {
      await badge.click();
      await page.waitForTimeout(250);
      const drawerText = await page.locator("#source-drawer").innerText();
      for (const re of EN_LEAK_PATTERNS) {
        if (re.test(drawerText)) {
          throw new Error(`English leak in ES drawer on stop ${i + 1}: ${re}`);
        }
      }
      const heading = await page.locator("#drawer-heading").innerText();
      if (/Field-note|Canonical|Close/i.test(heading)) {
        throw new Error("Drawer chrome not translated in ES");
      }
      await page.locator("#drawer-close").click();
      await page.waitForTimeout(150);
    }
    const bodyText = await page.locator(".stop-panel.active").innerText();
    for (const re of EN_LEAK_PATTERNS) {
      if (re.test(bodyText)) {
        throw new Error(`English leak in ES stop panel ${i + 1}: ${re}`);
      }
    }
  }
}

async function composite2x2(paths, outPath) {
  const require = createRequire(import.meta.url);
  let sharp;
  try {
    sharp = require("sharp");
  } catch {
    const { execSync } = await import("node:child_process");
    if (fs.existsSync("/usr/bin/montage")) {
      execSync(
        `montage ${paths.map((p) => `"${p}"`).join(" ")} -tile 2x2 -geometry 960x540+0+0 -background "#0D1E18" "${outPath}"`,
        { stdio: "inherit" }
      );
      return;
    }
    fs.copyFileSync(paths[0], outPath);
    return;
  }
  const tileW = 960;
  const tileH = 540;
  const composites = [];
  const positions = [
    [0, 0],
    [tileW, 0],
    [0, tileH],
    [tileW, tileH],
  ];
  for (let i = 0; i < paths.length; i++) {
    const buf = await sharp(paths[i]).resize(tileW, tileH, { fit: "cover" }).png().toBuffer();
    composites.push({ input: buf, left: positions[i][0], top: positions[i][1] });
  }
  await sharp({
    create: {
      width: tileW * 2,
      height: tileH * 2,
      channels: 3,
      background: "#0D1E18",
    },
  })
    .composite(composites)
    .png()
    .toFile(outPath);
}

async function main() {
  const errors = [];
  const failedUrls = [];
  const { server, baseUrl } = await startServer(DECK_ROOT);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: VIEWPORT });
  const page = await context.newPage();

  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(`console: ${msg.text()}`);
  });
  page.on("response", (res) => {
    const u = res.url();
    if (res.status() === 404 && u.startsWith(baseUrl)) failedUrls.push(u);
  });

  try {
    await page.goto(`${baseUrl}index.html?rm&still`, { waitUntil: "networkidle", timeout: 60000 });
    await page.waitForFunction(() => window.__ATLAS__?.DATA, { timeout: 15000 });

    await assertMapAndPins(page);
    await assertNoHudOverlap(page);
    await assertInteractivePin(page);
    await assertDrawerEs(page);

    const slidePaths = [];
    for (let i = 0; i < STOPS; i++) {
      await page.evaluate((idx) => window.__ATLAS__.setStop(idx), i);
      await page.waitForTimeout(650);
      const out = path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`);
      await page.screenshot({ path: out, type: "png" });
      slidePaths.push(out);
    }

    const contactPath = path.join(REVIEW, "contact-sheet.png");
    const { execSync } = await import("node:child_process");
    if (fs.existsSync("/usr/bin/montage")) {
      execSync(
        `montage ${slidePaths.map((p) => `"${p}"`).join(" ")} -tile 2x5 -geometry 384x216+4+4 -background "#0D1E18" "${contactPath}"`,
        { stdio: "inherit" }
      );
    } else {
      await composite2x2(slidePaths.slice(0, 4), contactPath);
    }

    await page.evaluate(() => window.__ATLAS__.setStop(0));
    await page.waitForTimeout(500);
    const coverShot = path.join(REVIEW, "_proof-cover.png");
    await page.screenshot({ path: coverShot });

    await page.evaluate(() => window.__ATLAS__.setStop(5));
    await page.waitForTimeout(400);
    await page.evaluate(() => window.__ATLAS__.selectHub("colombia", true));
    await page.waitForTimeout(400);
    const stop6Shot = path.join(REVIEW, "_proof-stop6.png");
    await page.screenshot({ path: stop6Shot });

    await page.evaluate(() => window.__ATLAS__.setStop(9));
    await page.waitForTimeout(700);
    const stop10Shot = path.join(REVIEW, "_proof-stop10.png");
    await page.screenshot({ path: stop10Shot });

    await page.evaluate(() => {
      window.__ATLAS__.setLang("es");
      window.__ATLAS__.setStop(2);
    });
    await page.waitForTimeout(400);
    await page.locator(".stop-panel.active .source-badge").first().click();
    await page.waitForTimeout(300);
    const esShot = path.join(REVIEW, "_proof-es.png");
    await page.screenshot({ path: esShot });

    const interactiveProof = path.join(REVIEW, "interactive-proof.png");
    await composite2x2([coverShot, stop6Shot, stop10Shot, esShot], interactiveProof);

    for (const tmp of [coverShot, stop6Shot, stop10Shot, esShot]) {
      if (fs.existsSync(tmp)) fs.unlinkSync(tmp);
    }

    fs.mkdirSync(ARTIFACTS, { recursive: true });
    fs.copyFileSync(contactPath, path.join(ARTIFACTS, "contact-sheet.png"));
    fs.copyFileSync(interactiveProof, path.join(ARTIFACTS, "interactive-proof.png"));

    if (errors.length) {
      throw new Error(`Console/page errors:\n${errors.join("\n")}`);
    }
    if (failedUrls.length) {
      throw new Error(`HTTP 404 assets:\n${failedUrls.join("\n")}`);
    }
    console.log("verify-and-capture OK", { slides: slidePaths.length, contactPath, interactiveProof });
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});