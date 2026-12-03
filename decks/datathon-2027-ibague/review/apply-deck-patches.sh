#!/usr/bin/env bash
# Run after tools/reveal/outline.sh — deck-local only (pattern from datathon-2027-propuesta).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IDX="$ROOT/index.html"

if ! grep -q 'datathon-skin.css' "$IDX"; then
  sed -i 's|id="theme" />|id="theme" />\n  <link rel="stylesheet" href="assets/datathon-skin.css" />|' "$IDX"
fi

python3 - "$IDX" <<'PY'
import re, pathlib
p = pathlib.Path(__import__("sys").argv[1])
html = p.read_text()

icons = [
    ("Restauración", "assets/icons/ambiental.svg"),
    ("Agua", "assets/icons/living-lab.svg"),
    ("Agro", "assets/icons/rural.svg"),
    ("Ciudad", "assets/icons/urbana.svg"),
]
for name, src in icons:
    block = (
        f'<div>\n      <div class="cth-ph-img">Example</div>\n'
        f'      <p class="cth-card__title" style="text-align:center;margin-top:0.35rem;">{name}</p>\n    </div>'
    )
    repl = (
        f'<div class="cth-focus-tile">\n'
        f'      <img class="cth-focus-tile__icon" src="{src}" alt="" />\n'
        f'      <p class="cth-card__title cth-focus-tile__name">{name}</p>\n    </div>'
    )
    if block in html:
        html = html.replace(block, repl, 1)

html = re.sub(r'\s*<div class="cth-ph-img">Example</div>\n', "\n", html)
html = re.sub(r'\s*<div class="cth-ph-logo">Example</div>\n', "\n", html)
html = re.sub(r'\s*<span class="cth-badge-example">Example</span>', "", html)
html = re.sub(
    r'<p style="font-size:0\.6em[^"]*">([^<]+)</p>',
    r'<p class="cth-deck-url">\1</p>',
    html,
)
html = re.sub(r'\s*<p class="cth-timeline__label"></p>\n', "", html)
html = re.sub(r'\s*<p class="cth-eyebrow">Example</p>\n', "\n", html)
html = re.sub(r'\s*<div class="cth-qr">Example QR</div>\s*', "\n", html)

chips = []
for kind, url in [
    ("Agendar 30 min", "https://calendar.google.com/calendar/appointments/schedules/AcZssZ0Zkts6WVj-ETWmyXszUkdBN8HCJ33uRIM5P0yGC8iTOEnt6-P8Jp5IkMoW2cu_4awViwBH1tvA"),
    ("cleantechhub.net", "https://www.cleantechhub.net"),
]:
    chips.append(f'<a class="cth-link-chip" href="{url}">{kind}</a>')
html = re.sub(
    r'(<div style="margin-top:0\.5rem;">)(.*?)(</div>)',
    lambda m: m.group(1) + "".join(chips) + m.group(3) if "cth-link-chip" in m.group(2) else m.group(0),
    html,
    count=1,
)

p.write_text(html)
PY

echo "Patched $IDX"