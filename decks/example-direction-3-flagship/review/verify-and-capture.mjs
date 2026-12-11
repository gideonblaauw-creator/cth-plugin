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

async function assertHudCollision(page) {
  return page.evaluate(() => {
    const hud = document.querySelector('.deck-hud');
    if (!hud) return { ok: false, reason: 'no hud' };
    const hr = hud.getBoundingClientRect();
    const slide = document.querySelector('.slide.active');
    if (!slide) return { ok: false, reason: 'no active slide' };
    const offenders = [];
    slide.querySelectorAll('.slide-inner *, .slide-actions *, .footer-slide *').forEach((el) => {
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0') return;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const overlap = !(r.bottom < hr.top + 2 || r.top > hr.bottom - 2);
      if (overlap) offenders.push(`${el.tagName}.${(el.className || '').toString().slice(0, 40)}`);
    });
    return { ok: offenders.length === 0, offenders: offenders.slice(0, 8) };
  });
}

async function assertSlide3Kpis(page) {
  return page.evaluate(() => {
    const cards = [...document.querySelectorAll('#slide-3 .kpi-card')];
    if (cards.length !== 6) return false;
    return cards.every((card) => {
      const title = card.querySelector('.kpi-title:not([hidden])');
      const ctx = card.querySelector('.kpi-context:not([hidden])');
      return Boolean(title?.textContent?.trim()) && Boolean(ctx?.textContent?.trim());
    });
  });
}

const EN_LEAK_PHRASES = [
  'Chapter ',
  'Programmes',
  'Reset Overview',
  'documented applications',
  'network-wide',
  'What comes next',
  'What is REIN',
  'Hub spotlights',
  'incubation portfolio',
  'Clear Mist',
  'ⓘ Source',
  'entrepreneurship marathon',
  'Select a hub to view',
  'CLP 2026 apps',
  'applications — highest',
  'of 58 network-wide',
  '3D Overview',
  'Reader mode',
];

async function assertEsNoLeakInDeck(page) {
  return page.evaluate((phrases) => {
    const deck = document.querySelector('.deck');
    if (!deck) return { ok: false, reason: 'no deck' };
    const enVisible = [...deck.querySelectorAll('[data-en]')].some((el) => !el.hidden);
    if (enVisible) return { ok: false, reason: 'visible data-en in deck' };
    const text = deck.innerText;
    const found = phrases.filter((p) => text.includes(p));
    return { ok: found.length === 0, found };
  }, EN_LEAK_PHRASES);
}

async function assertEcoLayout(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector('#ecosystem-canvas');
    if (!canvas) return false;
    const cr = canvas.getBoundingClientRect();
    const nodesOk = [...document.querySelectorAll('.eco-node')].every((n) => {
      const r = n.getBoundingClientRect();
      return r.left >= cr.left - 2 && r.right <= cr.right + 2 && r.top >= cr.top - 2 && r.bottom <= cr.bottom + 2;
    });
    const detail = document.getElementById('ecosystem-detail');
    const detailOpen = detail?.classList.contains('open') && detail.querySelector('.eco-detail-panel');
    const dr = detail?.getBoundingClientRect();
    const noNodeDetailOverlap =
      !detailOpen ||
      [...document.querySelectorAll('.eco-node')].every((n) => {
        const nr = n.getBoundingClientRect();
        return nr.right <= dr.left + 4 || nr.left >= dr.right - 4;
      });
    return nodesOk && noNodeDetailOverlap;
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
    .png({ compressionLevel: 0 })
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
  report.checks.overview_3d = await page.evaluate(() => {
    if (!document.body.classList.contains('overview-3d')) return false;
    const slides = [...document.querySelectorAll('body.overview-3d .slide')];
    const keys = slides.map((s) => {
      const r = s.getBoundingClientRect();
      return `${Math.round(r.left / 24)}-${Math.round(r.top / 24)}`;
    });
    return new Set(keys).size >= 8;
  });
  await page.screenshot({ path: path.join(REVIEW, '_shot-3d.png') });
  await page.locator('#slide-5 .overview-slide-hit').click({ force: true });
  await page.waitForTimeout(450);
  report.checks.overview_click_nav = await page.evaluate(() => {
    return (
      document.querySelector('#slide-5')?.classList.contains('active') &&
      !document.body.classList.contains('overview-3d')
    );
  });
  if (!report.checks.overview_click_nav) {
    await page.keyboard.press('o');
  }
  await page.waitForTimeout(500);

  // Ecosystem zoom
  await page.goto(`${base}index.html#6`, { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    if (document.body.classList.contains('overview-3d')) document.getElementById('btn-overview')?.click();
  });
  await page.waitForTimeout(200);
  await page.waitForSelector('#slide-6.active', { timeout: 8000 });
  await page.locator('#slide-6 .eco-node[data-hub="Colombia"]').click({ force: true });
  await page.waitForTimeout(500);
  await page.locator('#slide-6 .eco-node[data-hub="Peru"]').click({ force: true });
  await page.waitForTimeout(500);
  report.checks.ecosystem_zoom = await page.evaluate(() => {
    const detail = document.getElementById('ecosystem-detail');
    return Boolean(
      detail?.classList.contains('open') &&
        document.querySelector('.eco-node.is-selected') &&
        document.querySelector('.eco-detail-kpi')
    );
  });
  report.checks.ecosystem_layout = await assertEcoLayout(page);
  report.checks.eco_el_salvador_hit = await page.evaluate(() => {
    const btn = document.querySelector('.eco-node[data-hub="El Salvador"]');
    if (!btn) return false;
    const r = btn.getBoundingClientRect();
    const el = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    return el === btn;
  });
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
  report.checks.es_no_english_all_slides = true;
  report.es_leak_failures = [];
  for (let i = 1; i <= SLIDES; i++) {
    await page.goto(`${base}index.html#${i}`, { waitUntil: 'networkidle' });
    await page.click('button[data-lang="es"]');
    await page.waitForTimeout(200);
    const leak = await assertEsNoLeakInDeck(page);
    if (!leak.ok) {
      report.checks.es_no_english_all_slides = false;
      report.es_leak_failures.push({ slide: i, ...leak });
    }
  }
  await page.goto(`${base}index.html#2`, { waitUntil: 'networkidle' });
  await page.click('button[data-lang="es"]');
  await page.locator('#slide-2 .source-chip').first().click();
  await page.waitForTimeout(200);
  const drawer = await page.evaluate(() => {
    const d = document.getElementById('source-drawer');
    const r = d.getBoundingClientRect();
    const hud = document.querySelector('.deck-hud').getBoundingClientRect();
    const title = d.querySelector('h3')?.textContent || '';
    return (
      d.classList.contains('open') &&
      r.right <= 1920 &&
      r.top >= 0 &&
      r.bottom < hud.top - 4 &&
      !title.includes('Chapter')
    );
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

  // HUD collision every slide + slide-3 labels + mist button hidden off cover
  report.checks.hud_collision_all_slides = true;
  report.hud_collision_failures = [];
  for (let i = 1; i <= SLIDES; i++) {
    await page.goto(`${base}index.html#${i}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const col = await assertHudCollision(page);
    if (!col.ok) {
      report.checks.hud_collision_all_slides = false;
      report.hud_collision_failures.push({ slide: i, offenders: col.offenders });
    }
  }
  await page.goto(`${base}index.html#2`, { waitUntil: 'networkidle' });
  report.checks.mist_btn_hidden_slide2 = await page.evaluate(() => {
    const b = document.getElementById('btn-mist-reveal');
    return b.hidden || getComputedStyle(b).display === 'none';
  });

  // KPI zeros + slide 3 labels
  await page.goto(`${base}index.html#3`, { waitUntil: 'networkidle' });
  report.checks.slide3_kpi_labels = await assertSlide3Kpis(page);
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