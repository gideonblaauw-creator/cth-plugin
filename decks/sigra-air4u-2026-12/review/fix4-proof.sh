#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROOF="/opt/claude-files/Presentations/sigra-air4u-2026-12/fix4"
mkdir -p "$PROOF"
CHROMIUM="${CHROMIUM:-/usr/bin/chromium}"

shot() {
  local lang="$1" hash="$2" name="$3" wait="${4:-2000}"
  local url="file://${ROOT}/index.html?lang=${lang}#/${hash}"
  local tmp="${PROOF}/.tmp-${lang}-${hash}.png"
  "$CHROMIUM" --headless=new --disable-gpu --no-sandbox --window-size=1440,810 \
    --virtual-time-budget=$((wait + 5000)) \
  --screenshot="$tmp" "$url" 2>/dev/null
  convert "$tmp" -resize 1280x720! "${PROOF}/${name}" 2>/dev/null || \
    ffmpeg -y -i "$tmp" -vf scale=1280:720 "${PROOF}/${name}" 2>/dev/null
  rm -f "$tmp"
}

for lang in es en; do
  shot "$lang" 0 "cover-${lang}-1280x720.png" 1500
  shot "$lang" 3 "s4-showcase-${lang}-1280x720.png" 3000
  shot "$lang" 5 "slide-before-video-${lang}-1280x720.png" 1500
  shot "$lang" 6 "video-slide-${lang}-1280x720.png" 4000
done

cp "$ROOT/sigra-air4u-2026-12.pdf" "$ROOT/sigra-air4u-2026-12-en.pdf" "$PROOF/"

{
  echo "cut used: v6 placeholder"
  echo "parent_base: 4ac39d87f0676abe27225bb43a27d3011d7de4c7"
  echo "public_slug: decks.cleantechhub.net/sigra-air4u-2026-12/"
  echo ""
  echo "# Asset and PDF sizes (bytes) + md5"
  md5sum "$ROOT"/assets/video/sigra-plume-* "$ROOT"/sigra-air4u-2026-12*.pdf "$PROOF"/*.png 2>/dev/null
  ls -la "$ROOT"/assets/video/sigra-plume-* "$ROOT"/sigra-air4u-2026-12*.pdf
} | tee "$PROOF/sizes-and-md5.txt"

{
  echo "grep-proof $(date -u +%Y-%m-%dT%H:%MZ)"
  for pat in 'money-shot-v4' DHL '@' 'USD|COP' 'cliente|client'; do
    grep -RInE "$pat" "$ROOT/index.html" "$ROOT/SOURCES.md" 2>/dev/null && echo "FAIL: $pat" || echo "$pat: 0"
  done
  grep -RInE '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}' "$ROOT/index.html" && echo FAIL || echo "email: 0"
} | tee "$PROOF/grep-proof.txt"

REV="$ROOT/review/.fix4-pdf-pages"
mkdir -p "$REV/es" "$REV/en"
pdftoppm -png -r 144 "$ROOT/sigra-air4u-2026-12.pdf" "$REV/es/page"
pdftoppm -png -r 144 "$ROOT/sigra-air4u-2026-12-en.pdf" "$REV/en/page"
echo "distinct_es_pages: $(md5sum "$REV"/es/page-*.png | awk '{print $1}' | sort -u | wc -l) / $(ls "$REV"/es/page-*.png | wc -l)" | tee -a "$PROOF/sizes-and-md5.txt"
echo "distinct_en_pages: $(md5sum "$REV"/en/page-*.png | awk '{print $1}' | sort -u | wc -l) / $(ls "$REV"/en/page-*.png | wc -l)" | tee -a "$PROOF/sizes-and-md5.txt"
echo "video_slide_page_es_md5 (page 7): $(md5sum "$REV/es/page-07.png" | awk '{print $1}')"
echo "video_slide_page_en_md5 (page 7): $(md5sum "$REV/en/page-07.png" | awk '{print $1}')"