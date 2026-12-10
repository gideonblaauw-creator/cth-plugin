#!/usr/bin/env node
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const REVIEW = path.join(DECK_ROOT, "review");
const BASE = process.env.CTH_DECK_BASE || "http://127.0.0.1:8765/";

const FORBIDDEN = [/\$[0-9]/, /\bUSD\b/i, /\bUS\$/, /\bbc-/i, /\bDRAFT\b/, /\bHITL\b/, /github\.com/i, /monday\.com/i];

function scanForbidden(text, label) {
  const hits = FORBIDDEN.filter((re) => re.test(text)).map((re) => re.toString());
  if (hits.length) throw new Error(`Forbidden token in ${label}: ${hits.join(", ")}`);
}

async function setRoomSlide(page, i) {
  await page.evaluate((idx) => {
    document.body.classList.remove("reader-mode");
    document.querySelectorAll(".deck .slide").forEach((s, j) => s.classList.toggle("active", j === idx));
  }, i);
}

async function slideVoidCheck(page) {
  return page.evaluate(() => {
    const slide = document.querySelector(".slide.active");
    if (!slide) return { overflowX: true, voidRatio: 1, headClip: true };
    const body = slide.querySelector(".slide-body") || slide.querySelector(".slide-inner");
    const footer = slide.querySelector(".slide-footer");
    const slideRect = slide.getBoundingClientRect();
    const bodyRect = body ? body.getBoundingClientRect() : slideRect;
    const footerTop = footer ? footer.getBoundingClientRect().top : slideRect.bottom;
    const usedBottom = Math.max(bodyRect.bottom, footerTop);
    const lowerVoid = slideRect.bottom - usedBottom;
    const voidRatio = lowerVoid / slideRect.height;
    const overflowX = document.documentElement.scrollWidth > window.innerWidth + 2;
    const head = slide.querySelector(".slide-head");
    const headClip = head && head.getBoundingClientRect().top < slideRect.top - 4;
    return { voidRatio, overflowX, headClip };
  });
}

async function assertNoBilingualLeak(page) {
  return page.evaluate(() => {
    function visible(el) {
      const s = getComputedStyle(el);
      return s.display !== "none" && s.visibility !== "hidden" && el.getClientRects().length > 0;
    }
    let enVisible = 0;
    let esVisible = 0;
    document.querySelectorAll(".lang-en").forEach((el) => {
      if (visible(el)) enVisible++;
    });
    document.querySelectorAll(".lang-es").forEach((el) => {
      if (visible(el)) esVisible++;
    });
    return enVisible > 0 && esVisible > 0;
  });
}

async function shotDeck(page, outPath) {
  const frame = page.locator(".deck-frame");
  await frame.screenshot({ path: outPath });
}

async function main() {
  ["index.html", "assets/deck.js", "assets/deck.css", "data/kpis.json", "data/deck-interactive.json"].forEach((f) => {
    scanForbidden(fs.readFileSync(path.join(DECK_ROOT, f), "utf8"), f);
  });

  const browser = await chromium.launch({ headless: true });
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });

  const url = BASE.replace(/\/?$/, "/");
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForSelector(".slide.active");

  const slideCount = await page.locator(".deck .slide").count();
  console.log("scene_count", slideCount);

  for (let i = 0; i < slideCount; i++) {
    await setRoomSlide(page, i);
    await page.waitForTimeout(280);
    const v = await slideVoidCheck(page);
    if (v.overflowX) throw new Error(`Horizontal overflow on slide ${i + 1}`);
    if (v.headClip) throw new Error(`Header clip on slide ${i + 1}`);
    if (v.voidRatio > 0.24) throw new Error(`Lower void ${(v.voidRatio * 100).toFixed(1)}% on slide ${i + 1}`);
  }

  await setRoomSlide(page, 3);
  await page.waitForTimeout(400);
  await page.locator(".network-node").first().click();
  await page.waitForSelector(".network-node.active");

  await setRoomSlide(page, 7);
  await page.locator(".phase-btn").nth(1).click();
  await page.waitForSelector(".phase-btn.active");

  await setRoomSlide(page, 6);
  await page.locator(".op-tab").nth(2).click();
  await page.waitForSelector(".op-tab.active");

  await setRoomSlide(page, 2);
  await page.waitForTimeout(300);
  await page.locator(".slide.active .source-chip").first().click();
  await page.waitForSelector("#source-drawer.open");
  await page.click("#source-drawer-close");

  await page.click("#btn-lang");
  await page.waitForTimeout(350);
  if (await assertNoBilingualLeak(page)) throw new Error("Bilingual leak after ES toggle");

  await page.click("#btn-mode");
  await page.waitForSelector("body.reader-mode");
  const shown = await page.locator("body.reader-mode .slide").evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== "none").length);
  if (shown < slideCount) throw new Error("Reader mode missing chapters");

  await page.goto(url + "?rm=1", { waitUntil: "networkidle" });
  await page.waitForSelector("body.reduced-motion");

  await page.goto(url + "?still=1", { waitUntil: "networkidle" });
  await page.waitForSelector("body.still-mode");

  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.setItem("fibra-deck-mode", "room");
    localStorage.setItem("fibra-deck-lang", "en");
    document.documentElement.lang = "en";
    document.body.classList.remove("reader-mode");
  });
  await page.reload({ waitUntil: "networkidle" });

  for (let i = 0; i < slideCount; i++) {
    await setRoomSlide(page, i);
    await page.waitForTimeout(300);
    await shotDeck(page, path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`));
  }

  await setRoomSlide(page, 3);
  await page.locator(".network-node").nth(2).click();
  await setRoomSlide(page, 6);
  await page.locator(".op-tab").nth(1).click();
  await page.locator(".slide.active .source-chip").first().click();
  await page.click("#btn-lang");
  await shotDeck(page, path.join(REVIEW, "interactive-proof.png"));

  const cols = 4;
  const rows = Math.ceil(slideCount / cols);
  const sheet = await browser.newPage();
  const imgs = Array.from({ length: slideCount }, (_, i) => `slide-${String(i + 1).padStart(2, "0")}.png`);
  await sheet.setViewportSize({ width: 1920, height: rows * 304 });
  await sheet.setContent(
    `<body style="margin:0;background:#1a2420;display:grid;grid-template-columns:repeat(${cols},1fr);gap:6px;padding:6px">` +
      imgs.map((n) => `<img src="file://${path.join(REVIEW, n)}" />`).join("") +
      "</body>"
  );
  await sheet.screenshot({ path: path.join(REVIEW, "contact-sheet.png"), fullPage: true });
  await sheet.close();

  if (errors.length) throw new Error("Console errors: " + errors.join(" | "));

  await browser.close();
  console.log("QA_PASS");
}

main().catch((e) => {
  console.error("QA_FAIL", e);
  process.exit(1);
});