#!/usr/bin/env node
/**
 * Post-outline brand pass for FIBRA deck (REIN identity + production cleanup).
 * Run after tools/reveal/outline.sh --force (re-run this before build.sh if outline overwrites).
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.join(__dirname, "index.html");
const metaPath = path.join(__dirname, "deck-meta.json");

let html = fs.readFileSync(indexPath, "utf8");

if (!html.includes('href="assets/rein-fibra-skin.css"')) {
  html = html.replace(
    '<link rel="stylesheet" href="theme/cleantechhub.css" id="theme" />',
    '<link rel="stylesheet" href="theme/cleantechhub.css" id="theme" />\n  <link rel="stylesheet" href="assets/rein-fibra-skin.css" />'
  );
}

html = html.replace(
  /<span class="cth-badge-example">Example<\/span>\s*/g,
  ""
);

html = html.replace(
  /<p class="cth-wordmark cth-cover__brand">Cleantech<strong>HUB<\/strong><\/p>/,
  `<p class="cth-wordmark cth-cover__brand">REIN <strong>Hubs</strong></p>
      <p class="cth-wordmark--cth-credit">with Cleantech<strong>HUB</strong></p>`
);

html = html.replace(
  /<p class="cth-wordmark">Cleantech<strong>HUB<\/strong><\/p>/,
  `<p class="cth-wordmark">REIN <strong>Hubs</strong></p>
  <p class="cth-wordmark--cth-credit">with Cleantech<strong>HUB</strong></p>`
);

html = html.replace(
  /<div class="cth-ph-img">Example<\/div>/,
  `<div class="cth-cover__hero" aria-hidden="true"><p class="cth-cover__hero-mark">FIBRA</p></div>`
);

html = html.replace(
  /<div><div class="cth-ph-img" style="min-height:10rem;">Example<\/div><\/div>\s*/g,
  ""
);

html = html.replace(
  /<div class="cth-qr">Example QR<\/div>\s*<p style="font-size:0\.6em;">([^<]*)<\/p>/,
  `<p class="cth-closing__url">$1</p>`
);

html = html.replace(
  /<p class="cth-eyebrow">Example<\/p>\s*/g,
  ""
);

fs.writeFileSync(indexPath, html);

const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
meta.brand = "REIN";
meta.pillar = "others";
meta.credit = "REIN Hubs · with CleantechHUB";
meta.publish_note =
  "gated is a label only; real gate is Caddy/oauth2-proxy. REIN brand with CleantechHUB delivery credit.";
fs.writeFileSync(metaPath, `${JSON.stringify(meta, null, 2)}\n`);

console.log("Applied FIBRA REIN brand patch to index.html and deck-meta.json");