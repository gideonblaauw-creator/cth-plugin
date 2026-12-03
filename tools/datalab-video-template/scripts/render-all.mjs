#!/usr/bin/env node
import {execSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'out');
const manifestPath =
  process.env.DATALAB_MANIFEST_FILE ??
  path.join(root, 'sample', 'mompox-manifest.json');

fs.mkdirSync(outDir, {recursive: true});

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
process.env.DATALAB_MANIFEST = JSON.stringify(manifest);

const compositions = [
  {id: 'Hero', master: 'hero_master.mp4'},
  {id: 'Vertical', master: 'vertical_master.mp4'},
  {id: 'Square', master: 'square_master.mp4'},
  {id: 'EndCard', master: 'endcard_master.mp4'},
];

const timings = {};

for (const {id, master} of compositions) {
  const masterPath = path.join(outDir, master);
  const t0 = Date.now();
  console.log(`[render] ${id} -> ${master}`);
  execSync(`npx remotion render src/index.ts ${id} "${masterPath}" --muted`, {
    cwd: root,
    stdio: 'inherit',
    env: {...process.env},
  });
  timings[id] = ((Date.now() - t0) / 1000).toFixed(1);

  if (id !== 'EndCard') {
    const web = master.replace('_master.mp4', '_web.mp4');
    const wa = master.replace('_master.mp4', '_wa.mp4');
    encodeCap(path.join(outDir, master), path.join(outDir, web), '9M');
    encodeCap(path.join(outDir, master), path.join(outDir, wa), '4M');
  } else {
    const web = 'endcard_web.mp4';
    encodeCap(path.join(outDir, master), path.join(outDir, web), '9M');
  }
}

const report = {
  manifest: manifestPath,
  timingsSeconds: timings,
  outputs: fs.readdirSync(outDir).filter((f) => f.endsWith('.mp4')),
};
fs.writeFileSync(path.join(outDir, 'render-report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));

function encodeCap(input, output, cap) {
  const crf = cap === '4M' ? 30 : 26;
  const args = [
    '-y',
    '-i',
    input,
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    String(crf),
    '-movflags',
    '+faststart',
    '-an',
    '-fs',
    cap,
    output,
  ];
  const r = spawnSync('ffmpeg', args, {stdio: 'inherit'});
  if (r.status !== 0) {
    throw new Error(`ffmpeg failed for ${output}`);
  }
}