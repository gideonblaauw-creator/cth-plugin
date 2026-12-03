#!/usr/bin/env node
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";
import { execSync } from "child_process";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const OUT =
  process.env.VIDEO_RECT_OUT ||
  "/opt/claude-files/Presentations/agv-open-market-airtwin-2026-12/fix3/video-rect.txt";
const require = createRequire(path.resolve(DECK_ROOT, "../../tools/reveal/package.json"));
const puppeteer = require("puppeteer-core");
const executablePath =
  process.env.CHROME_PATH ||
  ["/usr/bin/chromium", "/usr/bin/google-chrome-stable"].find((p) => fs.existsSync(p));

function contentType(filePath) {
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".webm")) return "video/webm";
  if (filePath.endsWith(".mp4")) return "video/mp4";
  if (filePath.endsWith(".jpg")) return "image/jpeg";
  return "text/html";
}

async function measure(page) {
  return page.evaluate(() => {
    const wrap = document.querySelector(".fp-cilog-media");
    const video = document.querySelector("video.fp-cilog-media__live");
    const footer = document.querySelector("section.fp-cilog-video .fp-foot");
    const cap = document.querySelector(".fp-video-cap--cilog");
    const lines = [];
    const add = (label, el) => {
      if (!el) {
        lines.push(`${label}: null`);
        return;
      }
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      lines.push(
        `${label} rect: x=${r.x.toFixed(1)} y=${r.y.toFixed(1)} w=${r.width.toFixed(1)} h=${r.height.toFixed(1)} bottom=${(r.y + r.height).toFixed(1)}`
      );
      lines.push(
        `${label} computed: width=${cs.width} height=${cs.height} position=${cs.position} object-fit=${cs.objectFit} max-width=${cs.maxWidth} max-height=${cs.maxHeight}`
      );
    };
    add("section.fp-cilog-video", document.querySelector("section.fp-cilog-video"));
    add(".fp-cilog-media", wrap);
    add("video.fp-cilog-media__live", video);
    add(".fp-video-cap--cilog", cap);
    add("footer.fp-foot", footer);
    if (wrap && video) {
      const dw = Math.abs(wrap.getBoundingClientRect().width - video.getBoundingClientRect().width);
      lines.push(`wrap_vs_video_width_delta_px: ${dw.toFixed(2)}`);
    }
    if (wrap && footer) {
      const gap = footer.getBoundingClientRect().top - wrap.getBoundingClientRect().bottom;
      lines.push(`footer_top_minus_wrap_bottom_px: ${gap.toFixed(2)}`);
      lines.push(`accept_wrap_clearance: ${gap >= 8 ? "PASS" : "FAIL"} (need >= 8)`);
    }
    if (cap) {
      const sr = document.querySelector("section.fp-cilog-video").getBoundingClientRect();
      const cr = cap.getBoundingClientRect();
      lines.push(
        `caption_visible: ${cr.bottom <= sr.bottom + 1 && cr.top >= sr.top ? "PASS" : "FAIL"} (cap bottom=${(cr.y + cr.height).toFixed(1)} slide bottom=${sr.bottom.toFixed(1)})`
      );
    }
    return lines.join("\n");
  });
}

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(req.url.split("?")[0]).replace(/^\//, "") || "index.html";
  const fp = path.join(DECK_ROOT, rel);
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
    res.statusCode = 404;
    return res.end();
  }
  res.setHeader("Content-Type", contentType(fp));
  fs.createReadStream(fp).pipe(res);
});

await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await puppeteer.launch({
  executablePath,
  headless: true,
  args: ["--no-sandbox", "--disable-gpu", "--autoplay-policy=no-user-gesture-required"],
});
const page = await browser.newPage();
let sha = "unknown";
try {
  sha = execSync("git rev-parse HEAD", { cwd: path.resolve(DECK_ROOT, "../.."), encoding: "utf8" }).trim();
} catch {
  /* */
}
const blocks = [`commit=${sha}`];
for (const vp of [
  { w: 1440, h: 810 },
  { w: 1280, h: 720 },
]) {
  await page.setViewport({ width: vp.w, height: vp.h });
  for (const lang of ["es", "en"]) {
    await page.goto(`${base}index.html?lang=${lang}#/6`, { waitUntil: "networkidle0", timeout: 120000 });
    await page.waitForFunction(() => Reveal.isReady() && Reveal.getIndices().h === 6);
    await page.evaluate(async () => {
      const v = document.querySelector("video");
      if (!v) return;
      v.muted = true;
      v.currentTime = 4;
      await new Promise((r) => {
        v.addEventListener("seeked", r, { once: true });
        setTimeout(r, 2500);
      });
      try {
        await v.play();
      } catch {
        /* */
      }
    });
    await new Promise((r) => setTimeout(r, 400));
    blocks.push(`\n--- viewport=${vp.w}x${vp.h} lang=${lang} hash=#/6 ---\n${await measure(page)}`);
  }
}
const body = blocks.join("\n") + "\n";
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, body);
console.log(body);
await browser.close();
server.close();