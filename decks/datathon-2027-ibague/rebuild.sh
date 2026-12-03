#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
YAML="$ROOT/decks/datathon-2027-ibague/deck.yaml"
INDEX="$ROOT/decks/datathon-2027-ibague/index.html"
"$ROOT/tools/reveal/outline.sh" --force "$YAML"
if ! grep -q 'ibague-skin.css' "$INDEX"; then
  sed -i 's|id="theme" />|id="theme" />\n  <link rel="stylesheet" href="assets/ibague-skin.css" />|' "$INDEX"
fi
"$ROOT/tools/reveal/build.sh" datathon-2027-ibague
# Copy skin into dist
cp "$ROOT/decks/datathon-2027-ibague/assets/ibague-skin.css" "$ROOT/decks/datathon-2027-ibague/dist/assets/"
cp -a "$ROOT/decks/datathon-2027-ibague/fonts" "$ROOT/decks/datathon-2027-ibague/dist/fonts" 2>/dev/null || true