import { chromium } from 'playwright';
import { mkdir } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(__dir, '..', 'assets');
await mkdir(out, { recursive: true });

const shots = [
  { url: 'https://datalab.cleantechhub.net/app/#/lab/constructora-bolivar/gemelo-aire', file: 'datalab-bolivar-gemelo-aire.png' },
  { url: 'https://datalab.cleantechhub.net/app/#/datalab/innovacion/air4u', file: 'datalab-air4u-innovacion.png' },
];

const browser = await chromium.launch({
  headless: true,
  args: ['--no-sandbox', '--disable-gpu'],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
for (const s of shots) {
  await page.goto(s.url, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForTimeout(8000);
  await page.screenshot({ path: path.join(out, s.file), fullPage: false });
  console.log('wrote', s.file);
}
await browser.close();