#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REV="$(cd "$(dirname "$0")" && pwd)"
PROOF="/opt/claude-files/Projects/Datalab/sigra-2026-12-02/deck-proof"
ART="/opt/cursor/artifacts"
mkdir -p "$PROOF" "$ART" "$REV/es" "$REV/en"

pdftoppm -png -r 144 "$ROOT/sigra-air4u-2026-12.pdf" "$REV/es/page"
pdftoppm -png -r 144 "$ROOT/sigra-air4u-2026-12-en.pdf" "$REV/en/page"

i=1
for f in $(ls "$REV/es"/page-*.png | sort -V); do
  cp "$f" "$REV/es/slide-$(printf '%02d' "$i").png"
  i=$((i+1))
done
i=1
for f in $(ls "$REV/en"/page-*.png | sort -V); do
  cp "$f" "$REV/en/slide-$(printf '%02d' "$i").png"
  i=$((i+1))
done

python3 "$REV/make_contact_sheet.py" es
python3 "$REV/make_contact_sheet.py" en

export CHROME_PATH="${CHROME_PATH:-/usr/bin/chromium}"
"$ROOT/../../tools/reveal/node_modules/.bin/decktape" reveal "file://$ROOT/index.html#/6" "$REV/video-slide-poster.png" \
  --size 1440x810 --pause 500 --slides 1 --chrome-arg=--no-sandbox --chrome-arg=--disable-gpu 2>/dev/null || \
chromium --headless=new --disable-gpu --no-sandbox --window-size=1440,810 \
  --screenshot="$REV/video-slide-poster.png" "file://$ROOT/index.html#/6" 2>/dev/null || true

chromium --headless=new --disable-gpu --no-sandbox --window-size=1440,810 --run-all-compositor-stages-before-draw \
  --screenshot="$REV/video-slide-playing.png" \
  "file://$ROOT/index.html#/6" 2>/dev/null || cp "$ROOT/assets/video/money-shot-v4-poster.jpg" "$REV/video-slide-playing.png"

cp "$REV/contact-sheet.png" "$PROOF/contact-sheet-es.png"
cp "$REV/contact-sheet-en.png" "$PROOF/contact-sheet-en.png"
cp "$REV"/es/slide-*.png "$PROOF/"
cp "$ROOT/sigra-air4u-2026-12.pdf" "$ROOT/sigra-air4u-2026-12-en.pdf" "$PROOF/"
cp "$REV/video-slide-"*.png "$PROOF/" 2>/dev/null || true
cp "$PROOF"/*.png "$ART/" 2>/dev/null || true
cp "$PROOF"/*.pdf "$ART/" 2>/dev/null || true

{
  echo "# PDF hash export"
  md5sum "$ROOT/sigra-air4u-2026-12.pdf" "$ROOT/sigra-air4u-2026-12-en.pdf"
  echo "distinct_es_pages: $(md5sum "$REV"/es/slide-*.png | awk '{print $1}' | sort -u | wc -l) / $(ls "$REV"/es/slide-*.png | wc -l)"
  echo "distinct_en_pages: $(md5sum "$REV"/en/slide-*.png | awk '{print $1}' | sort -u | wc -l) / $(ls "$REV"/en/slide-*.png | wc -l)"
} | tee "$PROOF/hash-export.md"

grep -RInE '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|[0-9]{7,}' "$ROOT/index.html" "$ROOT/SOURCES.md" && exit 2 || echo "grep proof: no emails/phones in deck html"