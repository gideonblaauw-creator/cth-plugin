#!/usr/bin/env node
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const indexPath = path.join(__dirname, "index.html");
let html = fs.readFileSync(indexPath, "utf8");
const skinTag =
  '<link rel="stylesheet" href="assets/deck-skin.css" id="deck-skin" />';
if (!html.includes("deck-skin.css")) {
  html = html.replace(
    '<link rel="stylesheet" href="theme/cleantechhub.css" id="theme" />',
    `<link rel="stylesheet" href="theme/cleantechhub.css" id="theme" />\n  ${skinTag}`
  );
}
html = html.replace(/<span class="cth-badge-example">Example<\/span>\s*/g, "");
html = html.replace(
  /<p class="cth-eyebrow">Example<\/p>\s*/g,
  ""
);
html = html.replace(
  /<div class="cth-ph-logo">Example<\/div>/g,
  ""
);
fs.writeFileSync(indexPath, html);
console.log("apply-skin: linked deck-skin.css and removed Example chrome");