import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const puppeteer = require('../../../tools/reveal/node_modules/puppeteer-core');
import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = '/opt/claude-files/Presentations/sigra-air4u-2026-12/fix4/video-rect.txt';
mkdirSync(path.dirname(out), { recursive: true });
const chrome = process.env.CHROME_PATH || '/usr/bin/chromium';

async function measure(page, lang, vw, vh) {
  await page.setViewport({ width: vw, height: vh });
  await page.goto(`file://${root}/index.html?lang=${lang}#/6`, { waitUntil: 'networkidle0', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 1500));
  await page.evaluate(() => {
    document.querySelectorAll('.reveal .slides section').forEach((s) => {
      s.classList.remove('past', 'future', 'present');
    });
    const t = document.querySelector('section.fp-cilog-video');
    if (t) t.classList.add('present');
  });
  return page.evaluate(() => {
    const slide = document.querySelector('section.fp-cilog-video');
    const wrap = slide?.querySelector('.fp-cilog-media');
    const video = wrap?.querySelector('video');
    const caps = [...slide.querySelectorAll('.fp-video-cap--cilog')];
    const source = slide?.querySelector('.cth-source--above-foot');
    const foot = slide?.querySelector('.fp-foot');
    const r = (el) => el?.getBoundingClientRect();
    const w = r(wrap);
    const v = r(video);
    const slideR = r(slide);
    const cap0 = r(caps[0]);
    const src = r(source);
    const ft = r(foot);
    const gapL = w && slideR ? w.left - slideR.left : null;
    const gapR = w && slideR ? slideR.right - w.right : null;
    const vDelta =
      w && v
        ? Math.max(Math.abs(v.left - w.left), Math.abs(v.right - w.right), Math.abs(v.top - w.top), Math.abs(v.bottom - w.bottom))
        : null;
    const wrapAboveCap = w && cap0 ? cap0.top - w.bottom : null;
    const lastBottom = Math.max(src?.bottom ?? 0, ...caps.map((c) => c.getBoundingClientRect().bottom));
    const footGap = ft ? ft.top - lastBottom : null;
    const overlaps =
      caps.some((c) => {
        const cr = c.getBoundingClientRect();
        return w && cr.top < w.bottom - 1;
      }) || (src && w && src.top < w.bottom - 1);
    return {
      gapL: gapL != null ? Math.round(gapL * 10) / 10 : null,
      gapR: gapR != null ? Math.round(gapR * 10) / 10 : null,
      gapDelta: gapL != null && gapR != null ? Math.round(Math.abs(gapL - gapR) * 10) / 10 : null,
      videoInsetMax: vDelta != null ? Math.round(vDelta * 10) / 10 : null,
      wrapBottomToCapTop: wrapAboveCap != null ? Math.round(wrapAboveCap * 10) / 10 : null,
      lastLineToFooter: footGap != null ? Math.round(footGap * 10) / 10 : null,
      overlap: !!overlaps,
      wrap: w ? { w: Math.round(w.width), h: Math.round(w.height), l: Math.round(w.left), t: Math.round(w.top) } : null,
    };
  });
}

const browser = await puppeteer.launch({
  executablePath: chrome,
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage();
const lines = ['cut used: v6 placeholder', ''];
for (const lang of ['es', 'en']) {
  for (const [vw, vh, tag] of [
    [1440, 810, '1440x810'],
    [1280, 720, '1280x720'],
  ]) {
    const m = await measure(page, lang, vw, vh);
    lines.push(`${lang} ${tag}:`);
    lines.push(`  left_gap_px=${m.gapL} right_gap_px=${m.gapR} gap_delta_px=${m.gapDelta} (accept <=4)`);
    lines.push(`  video_inset_max_px=${m.videoInsetMax} (accept <=2)`);
    lines.push(`  wrap_bottom_to_first_cap_px=${m.wrapBottomToCapTop} (accept >0)`);
    lines.push(`  last_line_to_footer_px=${m.lastLineToFooter} (accept >=8)`);
    lines.push(`  overlap=${m.overlap} (accept false)`);
    lines.push(`  wrap_rect=${JSON.stringify(m.wrap)}`);
    lines.push('');
  }
}
await browser.close();
writeFileSync(out, lines.join('\n'));
console.log('wrote', out);