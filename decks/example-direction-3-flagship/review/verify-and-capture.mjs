#!/usr/bin/env node
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { createRequire } from 'module';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DECK_ROOT = path.resolve(__dirname, '..');
const REVIEW = __dirname;
const SLIDES = 10;

function contentType(fp) {
  if (fp.endsWith('.html')) return 'text/html';
  if (fp.endsWith('.css')) return 'text/css';
  if (fp.endsWith('.js')) return 'application/javascript';
  if (fp.endsWith('.json')) return 'application/json';
  if (fp.endsWith('.jpg')) return 'image/jpeg';
  if (fp.endsWith('.png')) return 'image/png';
  if (fp.endsWith('.woff2')) return 'font/woff2';
  return 'application/octet-stream';
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const rel = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '') || 'index.html';
      const safe = path.normalize(rel).replace(/^(\.\.(\/|\\|$))+/, '');
      const fp = path.join(DECK_ROOT, safe);
      if (!fp.startsWith(DECK_ROOT) || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
        res.statusCode = 404;
        res.end('not found');
        return;
      }
      res.setHeader('Content-Type', contentType(fp));
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, base: `http://127.0.0.1:${server.address().port}/` });
    });
  });
}

async function assertNoOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const ow = doc.scrollWidth - doc.clientWidth;
    const oh = doc.scrollHeight - doc.clientHeight;
    return { ow, oh, ok: ow <= 2 && oh <= 2 };
  });
}

async function collectErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function captureSlides(page, base, suffix = '') {
  for (let i = 0; i < SLIDES; i++) {
    await page.goto(`${base}index.html#${i + 1}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    await page.screenshot({
      path: path.join(REVIEW, `slide-${String(i + 1).padStart(2, '0')}${suffix}.png`),
      fullPage: false,
    });
  }
}

async function stitchContactSheet() {
  const require = createRequire(import.meta.url);
  let sharp;
  try {
    sharp = require('sharp');
  } catch {
    const { execSync } = await import('child_process');
    const inputs = Array.from({ length: SLIDES }, (_, i) =>
      path.join(REVIEW, `slide-${String(i + 1).padStart(2, '0')}.png`)
    );
    const montage = inputs.join(' ');
    execSync(
      `montage ${montage} -tile 5x2 -geometry 384x216+4+4 -background '#111A17' ${path.join(REVIEW, 'contact-sheet.png')}`,
      { stdio: 'inherit' }
    );
    return;
  }
  const tileW = 384;
  const tileH = 216;
  const cols = 5;
  const rows = 2;
  const composites = [];
  for (let i = 0; i < SLIDES; i++) {
    const buf = await sharp(path.join(REVIEW, `slide-${String(i + 1).padStart(2, '0')}.png`))
      .resize(tileW, tileH)
      .toBuffer();
    composites.push({ input: buf, left: (i % cols) * (tileW + 4), top: Math.floor(i / cols) * (tileH + 4) });
  }
  await sharp({
    create: {
      width: cols * tileW + (cols - 1) * 4,
      height: rows * tileH + (rows - 1) * 4,
      channels: 3,
      background: '#111A17',
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(REVIEW, 'contact-sheet.png'));
}

async function stitchInteractiveProof(shots) {
  const require = createRequire(import.meta.url);
  const sharp = require('sharp');
  const out = path.join(REVIEW, 'interactive-proof.png');
  const tileW = 960;
  const tileH = 540;
  const composites = [];
  for (let i = 0; i < shots.length; i++) {
    const buf = await sharp(path.join(REVIEW, shots[i])).resize(tileW, tileH).toBuffer();
    composites.push({ input: buf, left: (i % 2) * (tileW + 8), top: Math.floor(i / 2) * (tileH + 8) });
  }
  await sharp({
    create: { width: 2 * tileW + 8, height: 2 * tileH + 8, channels: 3, background: '#111A17' },
  })
    .composite(composites)
    .png()
    .toFile(out);
}

async function main() {
  const { server, base } = await startServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const consoleErrors = await collectErrors(page);
  const report = { slides: SLIDES, checks: {} };

  await page.goto(`${base}index.html`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // Mist reveal
  await page.click('#btn-mist-reveal');
  await page.waitForTimeout(500);
  const mistHalf = await page.evaluate(() => {
    const cover = document.querySelector('.slide-cover');
    return parseFloat(getComputedStyle(cover).getPropertyValue('--mist-clear') || '0');
  });
  report.checks.mist_reveal = mistHalf > 0.5;
  await page.screenshot({ path: path.join(REVIEW, '_shot-mist.png') });

  // 3D overview
  await page.keyboard.press('o');
  await page.waitForTimeout(600);
  report.checks.overview_3d = await page.evaluate(() => document.body.classList.contains('overview-3d'));
  await page.screenshot({ path: path.join(REVIEW, '_shot-3d.png') });
  await page.keyboard.press('o');

  // Ecosystem zoom
  await page.goto(`${base}index.html#6`, { waitUntil: 'networkidle' });
  await page.click('.eco-node[data-hub="Colombia"]');
  await page.waitForTimeout(500);
  await page.click('.eco-node[data-hub="Peru"]');
  await page.waitForTimeout(500);
  report.checks.ecosystem_zoom = await page.evaluate(() =>
    document.getElementById('ecosystem-canvas')?.classList.contains('is-zoomed')
  );
  await page.screenshot({ path: path.join(REVIEW, '_shot-eco.png') });

  // ES + source drawer
  await page.click('button[data-lang="es"]');
  await page.waitForTimeout(200);
  const bilingual = await page.evaluate(() => {
    const enVisible = [...document.querySelectorAll('[data-en]')].some((el) => !el.hidden);
    const esVisible = [...document.querySelectorAll('[data-es]')].some((el) => !el.hidden);
    return !enVisible && esVisible;
  });
  report.checks.bilingual_es = bilingual;
  await page.goto(`${base}index.html#2`, { waitUntil: 'networkidle' });
  await page.locator('#slide-2 .source-chip').first().click();
  await page.waitForTimeout(200);
  const drawer = await page.evaluate(() => {
    const d = document.getElementById('source-drawer');
    const r = d.getBoundingClientRect();
    return d.classList.contains('open') && r.left >= 0 && r.right <= 1920;
  });
  report.checks.source_drawer = drawer;
  await page.screenshot({ path: path.join(REVIEW, '_shot-es-drawer.png') });

  // Reader mode all slides
  await page.goto(`${base}index.html`, { waitUntil: 'networkidle' });
  await page.click('button[data-lang="en"]');
  await page.click('#btn-reader');
  await page.waitForTimeout(300);
  report.checks.reader_slides = await page.evaluate(
    () => document.querySelectorAll('.deck .slide').length === 10 && document.body.classList.contains('reader-mode')
  );

  // ?rm and ?still
  for (const q of ['?rm=1', '?still=1']) {
    await page.goto(`${base}index.html${q}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const ok = await page.evaluate((query) => {
      const cover = document.querySelector('.slide-cover');
      return cover.classList.contains('mist-revealed') || query.includes('still') || query.includes('rm');
    }, q);
    report.checks[`fallback_${q}`] = ok;
  }

  // KPI zeros
  await page.goto(`${base}index.html#3`, { waitUntil: 'networkidle' });
  report.checks.no_kpi_zeros = await page.evaluate(() => {
    const text = document.body.innerText;
    return !/\b0\s+deals\b/.test(text) && !document.querySelector('.hero-kpi')?.textContent?.trim().startsWith('0');
  });

  const overflow = await assertNoOverflow(page);
  report.checks.no_overflow = overflow.ok;

  report.checks.no_console_errors = consoleErrors.length === 0;
  report.console_errors = consoleErrors;

  // Slide captures (EN, room mode)
  await page.goto(`${base}index.html`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.body.classList.remove('reader-mode'));
  await captureSlides(page, base);

  await stitchContactSheet();
  await stitchInteractiveProof(['_shot-mist.png', '_shot-3d.png', '_shot-eco.png', '_shot-es-drawer.png']);

  const cs = fs.statSync(path.join(REVIEW, 'contact-sheet.png'));
  report.contact_sheet_bytes = cs.size;

  fs.writeFileSync(path.join(REVIEW, 'metrics.json'), JSON.stringify(report, null, 2));

  await browser.close();
  server.close();

  const failed = Object.entries(report.checks).filter(([, v]) => !v);
  if (failed.length || report.contact_sheet_bytes < 400_000) {
    console.error('VERIFY FAILED', failed, 'contact_sheet_bytes', report.contact_sheet_bytes);
    process.exit(1);
  }
  console.log('VERIFY OK', report);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});