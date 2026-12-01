#!/usr/bin/env bash
# Build PDF (decktape 1440×810) for fluvia-mompox-2026-12 only.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$ROOT/../.." && pwd)"
TOOL="$REPO/tools/reveal"
SLUG="fluvia-mompox-2026-12"

cd "$TOOL"
if [[ ! -d node_modules/reveal.js ]]; then
  npm ci
fi

PDF="$ROOT/$SLUG.pdf"
if [[ ! -e "$ROOT/reveal.js" ]]; then
  ln -sfn "$TOOL/node_modules/reveal.js" "$ROOT/reveal.js"
  ln -sfn "$TOOL/theme" "$ROOT/theme"
fi
export CHROME_PATH="${CHROME_PATH:-/usr/bin/chromium}"
URL="file://$ROOT/index.html?decktape=1"
if command -v npx >/dev/null 2>&1; then
  echo "Trying decktape …"
  if timeout 120s npx decktape reveal "$URL" "$PDF" \
    --size 1440x810 \
    --pause 2000 \
    --slides 1-10 \
    --url-load-timeout 120000 \
    --chrome-arg=--no-sandbox \
    --chrome-arg=--disable-gpu; then
    echo "PDF (decktape): $PDF"
    exit 0
  fi
  echo "decktape timeout/fail — fallback export-pdf.mjs"
fi
node "$ROOT/review/export-pdf.mjs"