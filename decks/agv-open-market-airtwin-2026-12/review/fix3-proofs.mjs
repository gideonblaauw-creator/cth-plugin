#!/usr/bin/env node
/** Fix-3 proofs: 1280×720 PNGs (es/en 00,05,06 mid-video), decktape PDFs, grep + sizes. */
import fs from "fs";
import path from "path";
import http from "http";
import crypto from "crypto";
import { execSync, spawnSync } from "child_process";
import { fileURLToPath } from "url";
import { createRequire } from "module";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, "..");
const PROOF_ROOT =
  process.env.FIX3_PROOF_DIR ||
  "/opt/claude-files/Presentations/agv-open-market-airtwin-2026-12/fix3";
const require = createRequire(path.resolve(DECK_ROOT, "../../tools/reveal/package.json"));
const puppeteer = require("puppeteer-core");
const executablePath =
  process.env.CHROME_PATH ||
  ["/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser"].find((p) =>
    fs.existsSync(p)
  );

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html";
  if (filePath.endsWith(".css")) return "text/css";
  if (filePath.endsWith(".js")) return "application/javascript";
  if (filePath.endsWith(".woff2")) return "font/woff2";
  if (filePath.endsWith(".jpg")) return "image/jpeg";
  if (filePath.endsWith(".png")) return "image/png";
  if (filePath.endsWith(".webm")) return "video/webm";
  if (filePath.endsWith(".mp4")) return "video/mp4";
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

async function waitForSlide(page, index) {
  await page.waitForFunction(() => typeof Reveal !== "undefined" && Reveal.isReady(), { timeout: 120000 });
  await page.waitForFunction((i) => Reveal.getIndices().h === i, { timeout: 30000 }, index);
  await page.evaluate(() => document.fonts?.ready);
  await new Promise((r) => setTimeout(r, 800));
}

async function seekVideoMidFrame(page) {
  await page.evaluate(async () => {
    const video = document.querySelector("section.present video");
    if (!video) return;
    const target = Math.max(1.5, (video.duration || 8) * 0.42);
    video.muted = true;
    video.currentTime = target;
    await new Promise((resolve) => {
      const done = () => resolve();
      video.addEventListener("seeked", done, { once: true });
      setTimeout(done, 2500);
    });
    try {
      await video.play();
    } catch {
      /* autoplay policy */
    }
    await new Promise((r) => setTimeout(r, 400));
  });
}

function md5File(p) {
  const h = crypto.createHash("md5");
  h.update(fs.readFileSync(p));
  return h.digest("hex");
}

function resize1280x720(src, dest) {
  const r = spawnSync(
    "ffmpeg",
    ["-y", "-i", src, "-vf", "scale=1280:720", dest],
    { encoding: "utf8" }
  );
  if (r.status !== 0) {
    throw new Error(`ffmpeg resize failed: ${r.stderr}`);
  }
}

async function captureHashes(lang, hashes, outDir) {
  const { server, baseUrl } = await startStaticServer(DECK_ROOT);
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox", "--disable-gpu", "--autoplay-policy=no-user-gesture-required"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 810, deviceScaleFactor: 1 });
  const langQuery = `lang=${lang}`;

  for (const h of hashes) {
    const hash = h === 0 ? "#/" : `#/${h}`;
    await page.goto(`${baseUrl}index.html?${langQuery}${hash}`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });
    await waitForSlide(page, h);
    if (h === 6) await seekVideoMidFrame(page);
    const tmp = path.join(outDir, `.tmp-${lang}-${String(h).padStart(2, "0")}.png`);
    await page.screenshot({ path: tmp, type: "png" });
    const out = path.join(outDir, `${lang}-${String(h).padStart(2, "0")}.png`);
    resize1280x720(tmp, out);
    fs.unlinkSync(tmp);
    console.log(`wrote ${out}`);
  }

  await browser.close();
  server.close();
}

function writeGrepProof(outDir) {
  const deckDir = DECK_ROOT;
  const lines = [];
  const run = (label, cmd) => {
    try {
      const out = execSync(cmd, { encoding: "utf8", cwd: deckDir }).trim();
      lines.push(`${label}: ${out || "0 matches"}`);
    } catch (e) {
      lines.push(`${label}: 0 matches`);
    }
  };
  run(
    "DHL (index.html, case-insensitive)",
    'grep -i DHL index.html && echo FAIL || echo 0'
  );
  run(
    "emails",
    "grep -E '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}' index.html && echo FAIL || echo 0"
  );
  run(
    "phones",
    "grep -E '\\+?[0-9]{3}[-. ]?[0-9]{3}[-. ]?[0-9]{4}' index.html && echo FAIL || echo 0"
  );
  run(
    "USD/COP amounts",
    "grep -Ei '(USD|COP|\\$[0-9])' index.html && echo FAIL || echo 0"
  );
  run(
    "cliente/client (slides)",
    "grep -Ei '\\bcliente\\b|\\bclient\\b' index.html && echo FAIL || echo 0"
  );
  run(
    "robots noindex",
    'grep -F "noindex" index.html | head -1'
  );
  run(
    "cth-deck-gated false",
    'grep -F "cth-deck-gated\" content=\"false\"" index.html | head -1'
  );
  const p = path.join(outDir, "grep-proof.txt");
  fs.writeFileSync(p, lines.join("\n") + "\n");
  console.log(`wrote ${p}`);
}

function writeSizesMd5(outDir, headSha) {
  const files = [
    "assets/agv-cilog-plume-orbit.webm",
    "assets/agv-cilog-plume-orbit.mp4",
    "assets/agv-cilog-plume-orbit-720p.mp4",
    "assets/agv-cilog-plume-orbit-poster.jpg",
  ];
  const lines = files.map((rel) => {
    const fp = path.join(DECK_ROOT, rel);
    const st = fs.statSync(fp);
    return `${rel}\tsize=${st.size}\tmd5=${md5File(fp)}`;
  });
  lines.push(`commit_head\t${headSha}`);
  const p = path.join(outDir, "sizes-and-md5.txt");
  fs.writeFileSync(p, lines.join("\n") + "\n");
  console.log(`wrote ${p}`);
}

function pdfPageMd5s(pdfPath) {
  const tmp = fs.mkdtempSync(path.join("/tmp", "fix3-pdf-"));
  execSync(`pdftoppm -png -r 72 ${JSON.stringify(pdfPath)} ${JSON.stringify(path.join(tmp, "p"))}`, {
    stdio: "pipe",
  });
  const pages = fs.readdirSync(tmp).filter((f) => f.endsWith(".png")).sort();
  const md5s = pages.map((f) => md5File(path.join(tmp, f)));
  fs.rmSync(tmp, { recursive: true, force: true });
  return md5s;
}

async function main() {
  fs.mkdirSync(PROOF_ROOT, { recursive: true });
  let headSha = "unknown";
  try {
    headSha = execSync("git rev-parse HEAD", {
      cwd: path.resolve(DECK_ROOT, "../.."),
      encoding: "utf8",
    }).trim();
  } catch {
    /* */
  }

  for (const lang of ["es", "en"]) {
    await captureHashes(lang, [0, 5, 6], PROOF_ROOT);
  }

  writeGrepProof(PROOF_ROOT);
  writeSizesMd5(PROOF_ROOT, headSha);

  const esPdf = path.join(DECK_ROOT, "agv-open-market-airtwin-2026-12.pdf");
  const enPdf = path.join(DECK_ROOT, "agv-open-market-airtwin-2026-12-en.pdf");
  for (const pdf of [esPdf, enPdf]) {
    if (!fs.existsSync(pdf)) {
      console.warn(`missing PDF ${pdf} — run build.sh first`);
      continue;
    }
    const base = path.basename(pdf);
    const dest = path.join(PROOF_ROOT, base);
    fs.copyFileSync(pdf, dest);
    const md5s = pdfPageMd5s(dest);
    const unique = new Set(md5s).size;
    console.log(`${base}: pages=${md5s.length} unique_page_md5s=${unique}`);
    if (unique !== md5s.length) throw new Error(`duplicate PDF pages in ${base}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});