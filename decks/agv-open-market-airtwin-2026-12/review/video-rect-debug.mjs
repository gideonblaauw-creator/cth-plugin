#!/usr/bin/env node
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { createRequire } from "module";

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

function rectLines(label, el) {
  if (!el) return [`${label}: null`];
  const r = el.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return [
    `${label} rect: x=${r.x.toFixed(1)} y=${r.y.toFixed(1)} w=${r.width.toFixed(1)} h=${r.height.toFixed(1)}`,
    `${label} computed: width=${cs.width} height=${cs.height} position=${cs.position} object-fit=${cs.objectFit} transform=${cs.transform} max-width=${cs.maxWidth}`,
    `${label} styleAttr: ${el.getAttribute("style") || "(none)"}`,
  ];
}

async function measure(page) {
  return page.evaluate(() => {
    const wrap = document.querySelector(".fp-cilog-media");
    const video = document.querySelector("video.fp-cilog-media__live");
    const section = document.querySelector("section.fp-cilog-video");
    const lines = [];
    const add = (label, el) => {
      if (!el) {
        lines.push(`${label}: null`);
        return;
      }
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      lines.push(
        `${label} rect: x=${r.x.toFixed(1)} y=${r.y.toFixed(1)} w=${r.width.toFixed(1)} h=${r.height.toFixed(1)}`
      );
      lines.push(
        `${label} computed: width=${cs.width} height=${cs.height} position=${cs.position} object-fit=${cs.objectFit} transform=${cs.transform} max-width=${cs.maxWidth}`
      );
      lines.push(`${label} styleAttr: ${el.getAttribute("style") || "(none)"}`);
    };
    add("section.fp-cilog-video", section);
    add(".fp-cilog-media", wrap);
    add("video.fp-cilog-media__live", video);
    add("img.fp-cilog-media__print", document.querySelector("img.fp-cilog-media__print"));
    add("img.fp-cilog-media__still", document.querySelector("img.fp-cilog-media__still"));
    if (wrap && video) {
      const dw = Math.abs(wrap.getBoundingClientRect().width - video.getBoundingClientRect().width);
      lines.push(`wrap_vs_video_width_delta_px: ${dw.toFixed(2)}`);
    }
    if (video) {
      lines.push(`video.videoWidth x videoHeight: ${video.videoWidth} x ${video.videoHeight}`);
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
await page.setViewport({ width: 1440, height: 810 });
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
  await new Promise((r) => setTimeout(r, 500));
}
const text = await measure(page);
const head = (() => {
  try {
    return fs
      .readFileSync(path.resolve(DECK_ROOT, "../../.git/HEAD"), "utf8")
      .trim();
  } catch {
    return "";
  }
})();
let sha = "unknown";
try {
  const { execSync } = await import("child_process");
  sha = execSync("git rev-parse HEAD", { cwd: path.resolve(DECK_ROOT, "../.."), encoding: "utf8" }).trim();
} catch {
  /* */
}
const body = `commit=${sha}\nviewport=1440x810\nhash=#/6\n${text}\n`;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, body);
console.log(body);
await browser.close();
server.close();