import { chromium } from "playwright";
import { createServer } from "http";
import { readFileSync, existsSync, mkdirSync } from "fs";
import { join, extname } from "path";
import { fileURLToPath } from "url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const ROOT = join(__dirname, "..");
const PORT = 8765;

const MIME = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".woff2": "font/woff2",
};

function serve(req, res) {
  let p = req.url.split("?")[0];
  if (p === "/") p = "/index.html";
  const file = join(ROOT, p);
  if (!file.startsWith(ROOT) || !existsSync(file)) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
  res.end(readFileSync(file));
}

const server = createServer(serve);
await new Promise((r) => server.listen(PORT, r));
const base = `http://127.0.0.1:${PORT}/index.html`;
const errors = [];

function fail(msg) {
  errors.push(msg);
  console.error("FAIL:", msg);
}

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const page = await context.newPage();
const consoleErrors = [];
const failedReq = [];
page.on("console", (m) => {
  if (m.type() === "error") consoleErrors.push(m.text());
});
page.on("pageerror", (e) => consoleErrors.push(String(e)));
page.on("requestfailed", (r) => failedReq.push(r.url()));

await page.goto(base, { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.evaluate(() => {
  const stage = document.getElementById("stage");
  const frame = document.getElementById("frame");
  stage.style.transform = "scale(1)";
  frame.style.width = "1920px";
  frame.style.height = "1080px";
});

const slideCount = await page.locator(".slide").count();
console.log("Slide count:", slideCount);

mkdirSync(join(ROOT, "review"), { recursive: true });

for (let i = 0; i < slideCount; i++) {
  await page.evaluate((idx) => {
    const slides = document.querySelectorAll(".slide");
    slides.forEach((s, j) => s.classList.toggle("active", j === idx));
  }, i);
  await page.waitForTimeout(400);
  const overflow = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
    sh: document.documentElement.scrollHeight,
    ch: document.documentElement.clientHeight,
  }));
  if (overflow.sw > overflow.cw + 2) fail(`Slide ${i + 1}: horizontal overflow ${overflow.sw} > ${overflow.cw}`);
  const vclip = await page.evaluate(() => {
    const s = document.querySelector(".slide.active");
    if (!s) return false;
    return s.scrollHeight <= s.clientHeight + 3;
  });
  if (!vclip) fail(`Slide ${i + 1}: vertical overflow (scrollHeight > clientHeight)`);
  const box = await page.locator(".slide.active").boundingBox();
  if (box && box.height < 400) fail(`Slide ${i + 1}: short active slide height ${box.height}`);
  if (i === 6) {
    const zeros = await page.evaluate(() =>
      [...document.querySelectorAll("#kpi-grid .kpi-val")].filter((el) => el.textContent.trim() === "0").length
    );
    if (zeros > 0) fail(`Slide 7: ${zeros} KPI cards show 0`);
  }
  await page.locator(".slide.active").screenshot({
    path: join(ROOT, "review", `slide-${String(i + 1).padStart(2, "0")}.png`),
  });
}

const logo = await page.locator(".deck-chrome img").first();
const nw = await logo.evaluate((img) => img.naturalWidth);
const nh = await logo.evaluate((img) => img.naturalHeight);
const bw = await logo.evaluate((img) => img.getBoundingClientRect().width);
const bh = await logo.evaluate((img) => img.getBoundingClientRect().height);
const logoRatio = nw / nh;
const boxRatio = bw / bh;
if (Math.abs(logoRatio - boxRatio) > 0.05) fail(`Logo aspect distortion ${logoRatio} vs ${boxRatio}`);

await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 4);
await page.waitForTimeout(300);
await page.click(".pipe-node[data-layer='l1']");
await page.waitForTimeout(200);
const arch = await page.locator("#arch-columns .arch-col").first().textContent();
if (!arch || arch.length < 8) fail("L1 architecture columns empty");

await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 9);
await page.waitForTimeout(300);
await page.click(".mat-step[data-step='3']");
await page.click(".mat-node[data-node='q3']");
await page.waitForTimeout(200);

await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 3);
await page.waitForTimeout(300);
await page.click(".role-tabs button[data-role='datalab']");
await page.waitForTimeout(200);
const roleHead = await page.locator("#role-mount .role-headline").textContent();
if (!roleHead || !/Datalab|Curaduría|curation/i.test(roleHead)) fail("Role tab Datalab content missing");

await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 2);
await page.waitForTimeout(200);
await page.click(".slide.active .src-chip").catch(() => fail("No src chip"));
await page.waitForTimeout(300);
const drawerOpen = await page.evaluate(() => document.getElementById("source-drawer").classList.contains("open"));
if (!drawerOpen) fail("#source-drawer not .open after chip click");
const drawerClip = await page.evaluate(() => {
  const d = document.getElementById("source-drawer");
  const t = document.getElementById("source-drawer-text");
  t.textContent =
    "Manual de Taller — Resumen ejecutivo; Desk Brief — Sesión 11 Dic 2026; verificación de citas largas sin recorte horizontal.";
  return t.scrollWidth <= d.clientWidth + 2;
});
if (!drawerClip) fail("#source-drawer text horizontally clipped");

await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 9);
const stepBox = await page.locator(".mat-step").first().boundingBox();
const slideBox = await page.locator(".slide.active").boundingBox();
if (stepBox && slideBox && stepBox.y < slideBox.y + 8) fail("Materiality step clipped at top of slide");

await page.click("#btn-lang-en");
await page.waitForTimeout(200);
const leak = await page.evaluate(() => {
  const en = document.querySelectorAll(".lang-en");
  let esVisible = 0;
  document.querySelectorAll(".lang-es").forEach((el) => {
    const s = getComputedStyle(el);
    if (s.display !== "none" && el.offsetParent !== null) esVisible++;
  });
  return { en: en.length, esVisible };
});
if (leak.esVisible > 0) fail(`Bilingual leak EN mode: ${leak.esVisible} visible .lang-es`);

await page.click("#btn-reader");
await page.waitForTimeout(400);
const visibleSlides = await page.evaluate(() =>
  [...document.querySelectorAll(".slide")].filter((s) => getComputedStyle(s).display !== "none").length
);
if (visibleSlides < slideCount) fail(`Reader mode: only ${visibleSlides}/${slideCount} slides visible`);

await page.goto(base + "?rm=1", { waitUntil: "networkidle" });
await page.waitForTimeout(300);
const rm = await page.evaluate(() => document.documentElement.dataset.rm);
if (rm !== "1") fail("?rm not set");

await page.goto(base + "?still=1", { waitUntil: "networkidle" });
const still = await page.evaluate(() => document.documentElement.dataset.still);
if (still !== "1") fail("?still not set");

const bodyText = await page.locator("body").innerText();
if (/cliente/i.test(bodyText)) fail("Forbidden word cliente in visible copy");

const html = readFileSync(join(ROOT, "index.html"), "utf8") + readFileSync(join(ROOT, "assets/deck.css"), "utf8");
if (/#f{2}0000|#f00\b|rgb\(\s*255\s*,\s*0\s*,\s*0/i.test(html)) fail("Red hex found in assets");

const forbidden = /\bbc-|DRAFT|HITL|github\.com|monday\.com/i;
if (forbidden.test(bodyText)) fail("Forbidden internal token in visible text");

await page.goto(base, { waitUntil: "networkidle" });
await page.evaluate(() => {
  document.getElementById("stage").style.transform = "scale(1)";
  document.getElementById("frame").style.width = "1920px";
  document.getElementById("frame").style.height = "1080px";
});
await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 4);
await page.click(".pipe-node[data-layer='l1']");
await page.click(".slide.active .src-chip");
await page.evaluate((idx) => {
  document.querySelectorAll(".slide").forEach((s, j) => s.classList.toggle("active", j === idx));
}, 9);
await page.click(".mat-node[data-node='q4']");
await page.click("#btn-lang-en");
await page.locator("#stage").screenshot({ path: join(ROOT, "review", "interactive-proof.png") });

const { execSync } = await import("child_process");
execSync("python3 review/build-contact-sheet.py", { cwd: ROOT, stdio: "inherit" });

if (consoleErrors.length) fail(`Console errors: ${consoleErrors.join("; ")}`);
if (failedReq.length) fail(`Failed requests: ${failedReq.join("; ")}`);

await browser.close();
server.close();

if (errors.length) {
  console.error("\nQA summary:", errors.length, "failure(s)");
  process.exit(1);
}
console.log("QA passed.");
process.exit(0);