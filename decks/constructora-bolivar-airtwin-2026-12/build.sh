#!/usr/bin/env bash
# Build PDFs (decktape 1440×810) for constructora-bolivar-airtwin-2026-12 — ES + EN.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$ROOT/../.." && pwd)"
TOOL="$REPO/tools/reveal"
SLUG="constructora-bolivar-airtwin-2026-12"

cd "$TOOL"
if [[ ! -d node_modules/reveal.js ]]; then
  npm ci
fi

if [[ ! -e "$ROOT/reveal.js" ]]; then
  ln -sfn "$TOOL/node_modules/reveal.js" "$ROOT/reveal.js"
  ln -sfn "$TOOL/theme" "$ROOT/theme"
fi
export CHROME_PATH="${CHROME_PATH:-/usr/bin/chromium}"

build_lang() {
  local LANG_CODE="$1"
  local PDF_NAME="$2"
  local PDF="$ROOT/$PDF_NAME"
  local URL="file://$ROOT/index.html?decktape=1&lang=${LANG_CODE}"
  if command -v npx >/dev/null 2>&1; then
    echo "decktape lang=${LANG_CODE} …"
    timeout 120s npx decktape reveal "$URL" "$PDF" \
      --size 1440x810 \
      --pause 1500 \
      --slides 1-11 \
      --url-load-timeout 120000 \
      --chrome-arg=--no-sandbox \
      --chrome-arg=--disable-gpu
    echo "PDF (${LANG_CODE}): $PDF"
  else
    echo "npx missing; skip decktape ${LANG_CODE}"
    return 1
  fi
}

build_lang es "${SLUG}.pdf"
build_lang en "${SLUG}-en.pdf"