#!/usr/bin/env bash
# Build PDFs (decktape 1440×810): ES default + EN (?lang=en).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$ROOT/../.." && pwd)"
TOOL="$REPO/tools/reveal"
SLUG="fluvia-mompox-2026-12"

cd "$TOOL"
if [[ ! -d node_modules/reveal.js ]]; then
  npm ci
fi

if [[ ! -e "$ROOT/reveal.js" ]]; then
  ln -sfn "$TOOL/node_modules/reveal.js" "$ROOT/reveal.js"
  ln -sfn "$TOOL/theme" "$ROOT/theme"
fi
export CHROME_PATH="${CHROME_PATH:-/usr/bin/chromium}"

export_pdf() {
  local lang="$1"
  local out="$2"
  local q="decktape=1&lang=${lang}"
  local URL="file://$ROOT/index.html?${q}"
  if command -v npx >/dev/null 2>&1; then
    echo "Trying decktape (${lang}) …"
    if timeout 120s npx decktape reveal "$URL" "$out" \
      --size 1440x810 \
      --pause 2000 \
      --slides 1-10 \
      --url-load-timeout 120000 \
      --chrome-arg=--no-sandbox \
      --chrome-arg=--disable-gpu; then
      echo "PDF (decktape): $out"
      return 0
    fi
    echo "decktape timeout/fail (${lang}) — fallback export-pdf.mjs"
  fi
  node "$ROOT/review/export-pdf.mjs" "$lang" "$out"
}

rm -f "$ROOT/review/slide-es-"*.png "$ROOT/review/slide-en-"*.png "$ROOT/review/slide-"[0-9]*.png 2>/dev/null || true

export_pdf es "$ROOT/$SLUG.pdf"
export_pdf en "$ROOT/${SLUG}-en.pdf"

rasterize_pdf() {
  local lang="$1"
  local pdf="$2"
  local prefix="$ROOT/review/slide-${lang}"
  if command -v pdftoppm >/dev/null 2>&1; then
    pdftoppm -png -r 150 "$pdf" "${prefix}" >/dev/null
    # pdftoppm names slide-es-01.png style
    return 0
  fi
  python3 - <<PY
import sys
from pathlib import Path
pdf = Path(${pdf@Q})
out_dir = Path(${ROOT@Q}) / "review"
try:
    import pypdfium2 as pdfium
except ImportError:
    sys.exit(0)
doc = pdfium.PdfDocument(str(pdf))
for i in range(len(doc)):
    page = doc[i]
    pil = page.render(scale=150/72).to_pil()
    pil.save(out_dir / f"slide-${lang}-{i+1:02d}.png")
PY
}

rasterize_pdf es "$ROOT/$SLUG.pdf"
rasterize_pdf en "$ROOT/${SLUG}-en.pdf"
python3 "$ROOT/review/make_contact_sheet.py" es
python3 "$ROOT/review/make_contact_sheet.py" en