#!/usr/bin/env node
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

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

async function assertNoKpiZero(page) {
  return page.evaluate(() => {
    const bad = [];
    document.querySelectorAll("[data-kpi]").forEach((el) => {
      const t = el.textContent.trim();
      if (!t || t === "0") bad.push(el.getAttribute("data-kpi") + "=" + t);
    });
    return bad;
  });
}

async function assertDrawerInViewport(page) {
  return page.evaluate(() => {
    const d = document.getElementById("source-drawer");
    if (!d || !d.classList.contains("open")) return { ok: false, reason: "not open" };
    const r = d.getBoundingClientRect();
    const pad = 2;
    const ok =
      r.left >= -pad &&
      r.right <= window.innerWidth + pad &&
      r.width > 200 &&
      d.scrollWidth <= d.clientWidth + 2;
    return { ok, right: r.right, vw: window.innerWidth, textW: d.scrollWidth, clientW: d.clientWidth };
  });
}

async function assertSlideFitsStage(page) {
  return page.evaluate(() => {
    const slide = document.querySelector(".slide.active");
    const frame = document.querySelector(".deck-frame");
    if (!slide || !frame) return { ok: false, reason: "missing slide/frame" };
    const s = slide.getBoundingClientRect();
    const f = frame.getBoundingClientRect();
    let outside = false;
    ["slide-head", "slide-body", "slide-footer", "cover-kpi-band"].forEach((cls) => {
      slide.querySelectorAll("." + cls).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom > s.bottom + 1 || r.top < s.top - 1) outside = true;
      });
    });
    const frameOverflow = s.bottom > f.bottom + 2 || s.top < f.top - 2;
    return { ok: !outside && !frameOverflow, outside, frameOverflow };
  });
}

function parseRgb(color) {
  const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3] };
}

function isLightTextColor(color) {
  const c = parseRgb(color);
  if (!c) return false;
  return c.r >= 200 && c.g >= 200 && c.b >= 200;
}

async function assertWhiteCardContrastOnSlide(page, slideIndex) {
  return page.evaluate(
    ({ idx, isLight }) => {
      const slide = document.querySelectorAll(".deck .slide")[idx];
      if (!slide) return { bad: [{ reason: "no slide" }] };
      const cards = slide.querySelectorAll(".card-white");
      const bad = [];
      cards.forEach((card) => {
        card.querySelectorAll("p, li, h3, h4, strong").forEach((el) => {
          if (el.closest(".copy-btn, button")) return;
          const color = getComputedStyle(el).color;
          const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
          if (!m) return;
          const r = +m[1];
          const g = +m[2];
          const b = +m[3];
          if (r >= 200 && g >= 200 && b >= 200) {
            bad.push({ tag: el.tagName, sample: el.textContent.slice(0, 50), color });
          }
        });
      });
      return { bad };
    },
    { idx: slideIndex, isLight: true }
  );
}

async function assertTopbarVisible(page) {
  return page.evaluate(() => {
    const t = document.querySelector(".deck-topbar");
    if (!t) return false;
    const r = t.getBoundingClientRect();
    return r.top >= -1 && r.bottom <= window.innerHeight && r.height >= 40;
  });
}

async function shotDeck(page, outPath) {
  await page.locator(".deck-frame").screenshot({ path: outPath });
}

async function shotViewport(page, outPath) {
  await page.screenshot({ path: outPath, fullPage: false });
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
  await setRoomSlide(page, 6);
  await page.waitForSelector(".slide.active .op-detail__left", { timeout: 8000 });

  const kpiBad = await assertNoKpiZero(page);
  if (kpiBad.length) throw new Error("KPI zero/empty: " + kpiBad.join(", "));
  if (!(await assertTopbarVisible(page))) throw new Error("Top bar clipped or missing");

  const slideCount = await page.locator(".deck .slide").count();
  console.log("scene_count", slideCount);

  for (let i = 0; i < slideCount; i++) {
    await setRoomSlide(page, i);
    await page.waitForTimeout(280);
    const v = await slideVoidCheck(page);
    if (v.overflowX) throw new Error(`Horizontal overflow on slide ${i + 1}`);
    if (v.headClip) throw new Error(`Header clip on slide ${i + 1}`);
    if (v.voidRatio > 0.34) throw new Error(`Lower void ${(v.voidRatio * 100).toFixed(1)}% on slide ${i + 1}`);
    const fit = await assertSlideFitsStage(page);
    if (!fit.ok) throw new Error(`Slide ${i + 1} clip/overflow: ${JSON.stringify(fit)}`);
  }

  for (const idx of [1, 10]) {
    await setRoomSlide(page, idx);
    await page.waitForTimeout(200);
    const contrast = await assertWhiteCardContrastOnSlide(page, idx);
    if (contrast.bad.length) {
      throw new Error(`Light text on .card-white slide ${idx + 1}: ${JSON.stringify(contrast.bad.slice(0, 3))}`);
    }
  }

  await setRoomSlide(page, 3);
  await page.locator(".network-node").first().click();
  await page.waitForSelector(".network-node.active");

  await setRoomSlide(page, 7);
  await page.locator(".phase-btn").nth(1).click();
  await page.waitForSelector(".phase-btn.active");

  await setRoomSlide(page, 6);
  await page.locator(".op-tab").nth(1).click();
  await page.waitForSelector(".op-tab.active");
  await page.waitForSelector(".deliver-card");

  await setRoomSlide(page, 2);
  await page.locator(".slide.active .source-chip").first().click();
  await page.waitForSelector("#source-drawer.open");
  const drawerOk = await assertDrawerInViewport(page);
  if (!drawerOk.ok) throw new Error("Source drawer clipping: " + JSON.stringify(drawerOk));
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
  await setRoomSlide(page, 6);
  await page.waitForSelector(".slide.active .op-detail__left");

  for (let i = 0; i < slideCount; i++) {
    await setRoomSlide(page, i);
    await page.waitForTimeout(320);
    await shotDeck(page, path.join(REVIEW, `slide-${String(i + 1).padStart(2, "0")}.png`));
  }

  await setRoomSlide(page, 3);
  await page.locator(".network-node").nth(1).click();
  await page.waitForTimeout(350);
  await shotDeck(page, path.join(REVIEW, "proof-ecosystem.png"));

  await setRoomSlide(page, 7);
  await page.locator(".phase-btn").nth(2).click();
  await page.waitForTimeout(350);
  await shotDeck(page, path.join(REVIEW, "proof-roadmap.png"));

  await setRoomSlide(page, 6);
  await page.locator(".op-tab").nth(1).click();
  await page.waitForSelector(".deliver-card");
  await page.locator(".op-detail__right .drawer-source-pill").click();
  await page.waitForSelector("#source-drawer.open");
  const drawerOk2 = await assertDrawerInViewport(page);
  if (!drawerOk2.ok) throw new Error("OP drawer proof clipping: " + JSON.stringify(drawerOk2));
  await shotViewport(page, path.join(REVIEW, "proof-op-drawer.png"));

  await page.click("#source-drawer-close");
  await page.click("#btn-lang");
  await page.waitForTimeout(300);
  await setRoomSlide(page, 0);
  await shotDeck(page, path.join(REVIEW, "proof-es.png"));

  execFileSync("python3", [path.join(REVIEW, "build_review_composites.py")], { stdio: "inherit" });

  const cs = fs.statSync(path.join(REVIEW, "contact-sheet.png"));
  if (cs.size < 400_000) throw new Error(`contact-sheet.png only ${cs.size} bytes`);

  if (errors.length) throw new Error("Console errors: " + errors.join(" | "));

  await browser.close();
  console.log("QA_PASS", "contact_sheet_bytes", cs.size);
}

main().catch((e) => {
  console.error("QA_FAIL", e);
  process.exit(1);
});