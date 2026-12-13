#!/usr/bin/env node
/**
 * Playwright QA @ 1920×1080 — Direction 8 Living Biosphere deck.
 */
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import { chromium } from "playwright";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const ARTIFACTS = "/opt/cursor/artifacts";

const consoleErrors = [];
const pageErrors = [];
const http404 = [];

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, "");
      const filePath = path.join(rootDir, safe);
      if (!filePath.startsWith(rootDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.statusCode = 404;
        res.end("not found");
        http404.push(req.url);
        return;
      }
      res.setHeader("Content-Type", contentType(filePath));
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

async function stitchContactSheet(slidePaths, outPath) {
  const tileW = 384;
  const tileH = 216;
  const cols = 5;
  const rows = 2;
  const gap = 2;
  const composites = [];
  for (let i = 0; i < slidePaths.length; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    const buf = await sharp(slidePaths[i]).resize(tileW, tileH, { fit: "cover" }).png().toBuffer();
    composites.push({
      input: buf,
      left: col * (tileW + gap),
      top: row * (tileH + gap),
    });
  }
  const width = cols * tileW + (cols - 1) * gap;
  const height = rows * tileH + (rows - 1) * gap;
  await sharp({
    create: { width, height, channels: 3, background: { r: 5, g: 14, b: 11 } },
  })
    .composite(composites)
    .png()
    .toFile(outPath);
  return { width, height };
}

async function stitchInteractive2x2(quadrants, outPath) {
  const w = 1920;
  const h = 1080;
  const order = [
    { file: quadrants.cover, left: 0, top: 0 },
    { file: quadrants.bloom, left: w, top: 0 },
    { file: quadrants.sandbox, left: 0, top: h },
    { file: quadrants.es, left: w, top: h },
  ];
  const composites = [];
  for (const q of order) {
    const buf = await sharp(q.file).resize(w, h, { fit: "cover" }).png().toBuffer();
    composites.push({ input: buf, left: q.left, top: q.top });
  }
  await sharp({
    create: { width: w * 2, height: h * 2, channels: 3, background: { r: 5, g: 14, b: 11 } },
  })
    .composite(composites)
    .png()
    .toFile(outPath);
  return { width: w * 2, height: h * 2 };
}

async function waitDeckReady(page) {
  await page.waitForFunction(() => window.__BIOSPHERE_DECK__?.getEngine(), { timeout: 15000 });
  await page.waitForTimeout(600);
}

async function emeraldPixels(page) {
  return page.evaluate(() => {
    const eng = window.__BIOSPHERE_DECK__.getEngine();
    eng.render();
    return eng.sampleEmeraldPixels();
  });
}

async function checkHudOverlap(page) {
  return page.evaluate(() => {
    const hud = document.querySelector(".hud-bar");
    const hudR = hud.getBoundingClientRect();
    const plaques = document.querySelectorAll(".chapter.active .plaque");
    const overlaps = [];
    plaques.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const hit = !(r.right <= hudR.left || r.left >= hudR.right || r.bottom <= hudR.top || r.top >= hudR.bottom);
      if (hit) overlaps.push({ plaque: i, top: r.top, hudBottom: hudR.bottom });
    });
    return overlaps;
  });
}

const EN_LEAK_PATTERNS = [
  /\bCHAPTER\b/,
  /\bLiving Swarm\b/i,
  /\bPrevious\b/,
  /\bNext\b/,
  /\bEvidence\b/,
  /\buniversity hubs\b/i,
  /\braised by ventures\b/i,
  /\bWhat began as a U\.S\./,
  /\bPULSE ECOSYSTEM\b/,
  /\bSCATTER\b/,
  /\bREGROUP\b/,
  /\bClose\b/,
  /\bReader\b/,
  /\bOur year in climate\b/
];

async function visibleText(page) {
  return page.evaluate(() => {
    const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let t = "";
    while (walk.nextNode()) {
      const node = walk.currentNode;
      const p = node.parentElement;
      if (!p || p.closest("[hidden]") || p.offsetParent === null) continue;
      if (p.closest("#source-drawer") && !p.closest("#source-drawer.open")) continue;
      const s = node.textContent.trim();
      if (s) t += s + "\n";
    }
    return t;
  });
}

async function main() {
  const failures = [];
  const { server, baseUrl } = await startStaticServer(DECK_ROOT);
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

  page.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(m.text());
  });
  page.on("pageerror", (e) => pageErrors.push(e.message));
  page.on("response", (res) => {
    if (res.status() === 404) http404.push(res.url());
  });

  await page.goto(`${baseUrl}index.html`, { waitUntil: "networkidle", timeout: 60000 });
  await waitDeckReady(page);

  const slidePaths = [];
  for (let ch = 0; ch < 10; ch++) {
    await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), ch);
    await page.waitForTimeout(500);
    const overlaps = await checkHudOverlap(page);
    if (overlaps.length) failures.push(`HUD overlap chapter ${ch + 1}: ${JSON.stringify(overlaps)}`);
    const emerald = await emeraldPixels(page);
    if (emerald <= 500) failures.push(`Canvas emerald pixels too low on chapter ${ch + 1}: ${emerald}`);
    const out = path.join(REVIEW, `slide-${String(ch + 1).padStart(2, "0")}.png`);
    await page.screenshot({ path: out, fullPage: false });
    slidePaths.push(out);
  }

  await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(5), 5);
  await page.waitForTimeout(400);
  const hubs = ["colombia", "peru", "guatemala", "costa_rica", "el_salvador"];
  for (const hub of hubs) {
    await page.click(`[data-hub-btn="${hub}"]`);
    await page.waitForTimeout(350);
    const hidden = await page.evaluate(() => document.getElementById("hub-dossier").hidden);
    if (hidden) failures.push(`Hub dossier did not open for ${hub}`);
  }
  await page.click("#btn-scatter");
  await page.waitForTimeout(300);
  await page.click("#btn-regroup");
  await page.waitForTimeout(300);

  await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), 0);
  await page.waitForTimeout(300);
  await page.locator('.chapter.active [data-evidence="cover"]').click();
  await page.waitForTimeout(200);
  const sourceHref = await page.getAttribute('[data-drawer="source"]', "href");
  const sourceTag = await page.evaluate(
    () => document.querySelector('[data-drawer="source"]')?.tagName
  );
  const yir = "https://decks.cleantechhub.net/rein-yir-2026/";
  if (sourceTag !== "A" || sourceHref !== yir) {
    failures.push(`Drawer source link invalid: tag=${sourceTag} href=${sourceHref}`);
  }
  const linkBox = await page.locator('[data-drawer="source"]').boundingBox();
  if (!linkBox || linkBox.width < 10 || linkBox.height < 10) {
    failures.push("Drawer source link not visible/clickable");
  }
  await page.evaluate(() => window.__BIOSPHERE_DECK__.setLang("es"));
  await page.waitForTimeout(400);
  const drawerTitle = await page.textContent("[data-drawer='title']");
  if (!drawerTitle || /Evidence|Chapter|Living/i.test(drawerTitle)) {
    failures.push(`Drawer did not translate on ES toggle: ${drawerTitle}`);
  }

  await page.evaluate(() => {
    document.getElementById("source-drawer").classList.remove("open");
    window.__BIOSPHERE_DECK__.setLang("es");
  });
  for (let ch = 0; ch < 10; ch++) {
    await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), ch);
    await page.waitForTimeout(200);
    const text = await visibleText(page);
    for (const pat of EN_LEAK_PATTERNS) {
      if (pat.test(text)) {
        failures.push(`EN leak ch ${ch + 1}: pattern ${pat}`);
        break;
      }
    }
  }

  if (consoleErrors.length) failures.push(`Console errors: ${consoleErrors.join(" | ")}`);
  if (pageErrors.length) failures.push(`Page errors: ${pageErrors.join(" | ")}`);
  if (http404.length) failures.push(`HTTP 404: ${http404.join(" | ")}`);

  const contactPath = path.join(REVIEW, "contact-sheet.png");
  const contactMeta = await stitchContactSheet(slidePaths, contactPath);
  if (contactMeta.width < 1900 || contactMeta.height < 430) {
    failures.push(`Contact sheet dimensions too small: ${contactMeta.width}x${contactMeta.height}`);
  }

  await page.evaluate(() => window.__BIOSPHERE_DECK__.setLang("en"));
  await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), 0);
  await page.waitForTimeout(400);
  const coverShot = path.join(REVIEW, "_tmp-cover.png");
  await page.screenshot({ path: coverShot });

  await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), 4);
  await page.waitForTimeout(400);
  const bloomShot = path.join(REVIEW, "_tmp-bloom.png");
  await page.screenshot({ path: bloomShot });

  await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), 5);
  await page.click('[data-hub-btn="colombia"]');
  await page.waitForTimeout(500);
  const sandboxShot = path.join(REVIEW, "_tmp-sandbox.png");
  await page.screenshot({ path: sandboxShot });

  await page.evaluate(() => window.__BIOSPHERE_DECK__.setLang("es"));
  await page.evaluate((i) => window.__BIOSPHERE_DECK__.setChapter(i), 0);
  await page.locator(".chapter.active [data-evidence='cover']").click();
  await page.waitForTimeout(400);
  const esShot = path.join(REVIEW, "_tmp-es.png");
  await page.screenshot({ path: esShot });

  const interactivePath = path.join(REVIEW, "interactive-proof.png");
  const interactiveMeta = await stitchInteractive2x2(
    { cover: coverShot, bloom: bloomShot, sandbox: sandboxShot, es: esShot },
    interactivePath
  );
  if (interactiveMeta.width < 3800 || interactiveMeta.height < 2100) {
    failures.push(`Interactive proof dimensions too small: ${interactiveMeta.width}x${interactiveMeta.height}`);
  }

  for (const tmp of [coverShot, bloomShot, sandboxShot, esShot]) {
    try {
      fs.unlinkSync(tmp);
    } catch {
      /* ignore */
    }
  }

  fs.mkdirSync(ARTIFACTS, { recursive: true });
  fs.copyFileSync(contactPath, path.join(ARTIFACTS, "contact-sheet.png"));
  fs.copyFileSync(interactivePath, path.join(ARTIFACTS, "interactive-proof.png"));

  await browser.close();
  server.close();

  if (failures.length) {
    console.error("VERIFY FAILED:\n", failures.join("\n"));
    process.exit(1);
  }
  console.log("VERIFY OK — slides, contact-sheet, interactive-proof");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});