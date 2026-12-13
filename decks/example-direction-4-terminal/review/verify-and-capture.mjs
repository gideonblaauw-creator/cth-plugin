#!/usr/bin/env node
import fs from "fs";
import path from "path";
import http from "http";
import { fileURLToPath } from "url";
import sharp from "sharp";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = __dirname;
const SLIDES = 10;

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".json")) return "application/json";
  return "application/octet-stream";
}

function startServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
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
    server.listen(0, "127.0.0.1", () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

function rectsOverlap(a, b) {
  return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
}

const EN_LEAK_PATTERNS = [
  /\bWhat is REIN\b/i,
  /\bNetwork brief\b/i,
  /\bHub command matrix\b/i,
  /\bReader mode\b/i,
  /\bRoom mode\b/i,
  /\bChapter:\b/i,
  /\bFilter,\s*sort\b/i,
  /\bThe biggest cohort\b/i,
  /\bThe busiest call\b/i,
  /\bCentral America cluster\b/i,
  /\bKeep the network running\b/i,
  /\bFocus sectors\b/i,
  /\bGreen jobs\b/i,
  /\bUniversity hubs\b/i,
  /\bCommand ⌘K\b/i,
  /\bAUDIT\b/,
  /\bONLINE\b/,
  /\bHub inspector\b/i,
  /\bincubation ventures\b/i,
  /\bAll 23 deals\b/i,
  /\bup to\b/i,
  /\bSUPPORT LOCK\b/i,
];

async function assertNoHudOverlap(page) {
  const issues = [];
  for (let i = 0; i < SLIDES; i++) {
    await page.evaluate((idx) => {
      document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
    }, i);
    await page.waitForTimeout(120);
    const result = await page.evaluate(() => {
      const topHud = document.querySelector(".hud-ticker--top");
      const botHud = document.querySelector(".hud-ticker--bottom");
      const slide = document.querySelector(".slide.active");
      if (!topHud || !botHud || !slide) return { ok: false, msg: "missing hud or slide" };
      const topR = topHud.getBoundingClientRect();
      const botR = botHud.getBoundingClientRect();
      const bad = [];
      slide.querySelectorAll("h1,h2,h3,p,.kpi-num,.kpi-card,.hub-table,.cap-row,.ca-card,.boot-grid").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 2 || r.height < 2) return;
        if (r.top < topR.bottom - 1 && r.bottom > topR.top) bad.push("top");
        if (r.bottom > botR.top + 1 && r.top < botR.bottom) bad.push("bottom");
      });
      return { ok: bad.length === 0, bad: bad.length };
    });
    if (!result.ok) issues.push(`slide ${i + 1}: overlap ${JSON.stringify(result)}`);
  }
  return issues;
}

async function assertEsNoLeak(page) {
  await page.evaluate(() => {
    localStorage.setItem("rein-terminal-lang", "es");
    location.reload();
  });
  await page.waitForFunction(() => document.documentElement.lang === "es", null, { timeout: 15000 });
  await page.waitForFunction(() => document.documentElement.dataset.deckReady === "1", null, { timeout: 15000 });
  const leaks = [];
  for (let i = 0; i < SLIDES; i++) {
    await page.evaluate((idx) => {
      document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
    }, i);
    await page.waitForTimeout(80);
    const text = await page.locator(".slide.active").innerText();
    for (const re of EN_LEAK_PATTERNS) {
      if (re.test(text)) leaks.push(`slide ${i + 1}: ${re}`);
    }
  }
  return leaks;
}

async function montage2x5(files, outPath) {
  const tileW = 384;
  const tileH = 216;
  const composites = [];
  for (let i = 0; i < files.length; i++) {
    const buf = await sharp(files[i]).resize(tileW, tileH).toBuffer();
    composites.push({ input: buf, left: (i % 5) * tileW, top: Math.floor(i / 5) * tileH });
  }
  await sharp({
    create: { width: tileW * 5, height: tileH * 2, channels: 3, background: "#070D0B" },
  })
    .composite(composites)
    .png()
    .toFile(outPath);
}

async function montage2x2(files, outPath) {
  const w = 960;
  const h = 540;
  const composites = [];
  for (let i = 0; i < 4; i++) {
    const buf = await sharp(files[i]).resize(w, h).toBuffer();
    composites.push({ input: buf, left: (i % 2) * w, top: Math.floor(i / 2) * h });
  }
  await sharp({ create: { width: w * 2, height: h * 2, channels: 3, background: "#070D0B" } })
    .composite(composites)
    .png()
    .toFile(outPath);
}

const { server, baseUrl } = await startServer(DECK_ROOT);
const errors = [];
const consoleErrors = [];
const failedResponses = [];

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });

page.on("console", (msg) => {
  if (msg.type() === "error") consoleErrors.push(msg.text());
});
page.on("pageerror", (err) => consoleErrors.push(String(err)));
page.on("response", (res) => {
  const u = res.url();
  if (res.status() === 404 && u.includes("127.0.0.1")) failedResponses.push(u);
});

try {
  await page.goto(`${baseUrl}index.html?still=1`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForFunction(() => document.documentElement.dataset.deckReady === "1", null, { timeout: 15000 });

  const slideFiles = [];
  for (let i = 0; i < SLIDES; i++) {
    await page.evaluate((idx) => {
      document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
    }, i);
    await page.waitForTimeout(200);
    const out = path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`);
    await page.screenshot({ path: out, fullPage: false });
    slideFiles.push(out);
  }

  const overlapIssues = await assertNoHudOverlap(page);
  if (overlapIssues.length) errors.push(...overlapIssues.map((x) => `HUD overlap: ${x}`));

  // Command palette
  await page.keyboard.press("Control+k");
  await page.waitForSelector("#cmd-palette.open");
  await page.fill("#cmd-input", "07");
  await page.waitForTimeout(100);
  await page.keyboard.press("Enter");
  await page.waitForTimeout(150);
  const afterCmd = await page.evaluate(() => [...document.querySelectorAll(".slide")].findIndex((s) => s.classList.contains("active")));
  if (afterCmd !== 6) errors.push(`Command palette navigation expected slide 7, got ${afterCmd + 1}`);

  // Hub matrix filter/sort
  await page.evaluate(() => {
    document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === 5));
  });
  await page.fill("#hub-filter", "per");
  await page.selectOption("#hub-sort", "clp");
  await page.waitForTimeout(120);
  const hubRows = await page.$$eval("#hub-tbody tr", (rows) => rows.map((r) => r.textContent.trim()));
  if (hubRows.length !== 1 || !/PE/.test(hubRows[0])) errors.push(`Hub filter failed: ${JSON.stringify(hubRows)}`);
  await page.selectOption("#hub-sort", "name");
  await page.fill("#hub-filter", "");
  await page.waitForTimeout(80);
  if ((await page.$$("#hub-tbody tr")).length !== 5) errors.push("Hub matrix should list 5 hubs after clear");

  // Audit drawer EN
  await page.evaluate(() => localStorage.setItem("rein-terminal-lang", "en"));
  await page.reload({ waitUntil: "networkidle", url: `${baseUrl}index.html?still=1` });
  await page.waitForFunction(() => document.documentElement.dataset.deckReady === "1");
  await page.evaluate(() => {
    document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === 2));
  });
  await page.click('.slide.active [data-audit="capital"]');
  await page.waitForSelector("#source-drawer.open");
  await page.waitForTimeout(350);
  const drawerEn = await page.locator("#drawer-body").innerText();
  if (!/US\$42/.test(drawerEn)) errors.push("Audit drawer EN missing capital text");

  // ES toggle with drawer open
  await page.click("#btn-lang");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  await page.waitForTimeout(200);
  const drawerEs = await page.locator("#drawer-body").innerText();
  if (/mobilised/i.test(drawerEs)) errors.push("Audit drawer still English after ES toggle");

  const drawerBox = await page.evaluate(() => {
    const el = document.getElementById("source-drawer");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
  });
  if (!drawerBox || drawerBox.right > 1920.5 || drawerBox.left < -0.5) {
    errors.push(`Drawer out of viewport: ${JSON.stringify(drawerBox)}`);
  }

  const esLeaks = await assertEsNoLeak(page);
  if (esLeaks.length) errors.push(...esLeaks.map((l) => `ES leak: ${l}`));

  // Interactive proof shots
  await page.evaluate(() => {
    localStorage.setItem("rein-terminal-lang", "en");
    location.reload();
  });
  await page.waitForFunction(() => document.documentElement.dataset.deckReady === "1");
  await page.keyboard.press("Control+k");
  await page.waitForSelector("#cmd-palette.open");
  const proof1 = path.join(REVIEW, "_proof-cmd.png");
  await page.screenshot({ path: proof1 });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(120);
  const paletteClosed = await page.evaluate(() => {
    const p = document.getElementById("cmd-palette");
    if (!p) return false;
    const style = getComputedStyle(p);
    return !p.classList.contains("open") && p.hasAttribute("hidden") && style.display === "none" && style.visibility === "hidden";
  });
  if (!paletteClosed) errors.push("Command palette backdrop still active after Escape");

  await page.evaluate(() => {
    document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === 5));
  });
  await page.click("#hub-tbody tr:first-child");
  const proof2 = path.join(REVIEW, "_proof-hub.png");
  await page.screenshot({ path: proof2 });

  await page.evaluate(() => {
    document.getElementById("source-drawer")?.classList.remove("open");
    document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === 2));
  });
  await page.locator('.slide.active [data-audit="hubs"]').click();
  await page.waitForSelector("#source-drawer.open");
  await page.waitForTimeout(350);
  const proof3 = path.join(REVIEW, "_proof-audit-en.png");
  await page.screenshot({ path: proof3 });
  const drawerProofBox = await page.evaluate(() => {
    const r = document.getElementById("source-drawer").getBoundingClientRect();
    return { left: r.left, right: r.right };
  });
  if (drawerProofBox.right > 1920 || drawerProofBox.left < 0) {
    errors.push(`Drawer proof clipping: ${JSON.stringify(drawerProofBox)}`);
  }

  await page.click("#btn-lang");
  await page.waitForFunction(() => document.documentElement.lang === "es");
  const proof4 = path.join(REVIEW, "_proof-audit-es.png");
  await page.screenshot({ path: proof4 });

  const contactSheet = path.join(REVIEW, "contact-sheet.png");
  await montage2x5(slideFiles, contactSheet);
  const interactiveProof = path.join(REVIEW, "interactive-proof.png");
  await montage2x2([proof1, proof2, proof3, proof4], interactiveProof);

  fs.copyFileSync(contactSheet, "/opt/cursor/artifacts/contact-sheet.png");
  fs.copyFileSync(interactiveProof, "/opt/cursor/artifacts/interactive-proof.png");

  if (consoleErrors.length) errors.push(...consoleErrors.map((e) => `console: ${e}`));
  if (failedResponses.length) errors.push(...failedResponses.map((u) => `404: ${u}`));

  if (errors.length) {
    console.error("VERIFY FAILED:\n", errors.join("\n"));
    process.exit(1);
  }
  console.log("verify ok:", SLIDES, "slides, contact-sheet + interactive-proof");
} finally {
  await browser.close();
  server.close();
}