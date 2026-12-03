#!/usr/bin/env bash
# Run after tools/reveal/outline.sh — patches toolkit placeholders for this slug only.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IDX="$ROOT/index.html"

# Skin link (outline overwrites index.html)
if ! grep -q 'datathon-skin.css' "$IDX"; then
  sed -i 's|id="theme" />|id="theme" />\n  <link rel="stylesheet" href="assets/datathon-skin.css" />|' "$IDX"
fi

# Focus-areas: render YAML icons (outline template ignores area.image)
python3 - "$IDX" <<'PY'
import re, pathlib
p = pathlib.Path(__import__("sys").argv[1])
html = p.read_text()
icons = [
    ("Programs", "assets/icons/dataton.svg"),
    ("Growth", "assets/icons/mercado.svg"),
    ("Datalab", "assets/icons/living-lab.svg"),
    ("Nexus", "assets/icons/vitrina.svg"),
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

html = html.replace(
    'class="cth-ph-img" style="min-height:3rem;object-fit:cover;"',
    'class="cth-ph-img cth-showcase-shot" style="object-fit:contain;object-position:top center;"',
)

html = re.sub(
    r'<div class="cth-qr">Example QR</div>\s*<p style="font-size:0\.6em;">[^<]+</p>',
    "",
    html,
    count=1,
)

cta = (
    '<p class="cth-cta-link"><a href="https://calendar.google.com/calendar/appointments/schedules/'
    "AcZssZ0Zkts6WVj-ETWmyXszUkdBN8HCJ33uRIM5P0yGC8iTOEnt6-P8Jp5IkMoW2cu_4awViwBH1tvA"
    '">Reservar llamada de 30 minutos</a></p>'
)
html = html.replace(
    '<p class="cth-closing__text">',
    cta + "\n  " + '<p class="cth-closing__text">',
    1,
)

chips = (
    '<a class="cth-link-chip" href="https://www.cleantechhub.net">Web</a>'
    '<a class="cth-link-chip" href="https://datalab.cleantechhub.net/app/dataton-2026/index.html">Vitrina Datatón 2026</a>'
    '<a class="cth-link-chip" href="https://calendar.google.com/calendar/appointments/schedules/'
    "AcZssZ0Zkts6WVj-ETWmyXszUkdBN8HCJ33uRIM5P0yGC8iTOEnt6-P8Jp5IkMoW2cu_4awViwBH1tvA"
    '">Agenda 30 min</a>'
)
html = re.sub(
    r'<span class="cth-link-chip">Web</span><span class="cth-link-chip">Vitrina Datatón 2026</span><span class="cth-link-chip">Agenda 30 min</span>',
    chips,
    html,
    count=1,
)

# Remove toolkit "Example" placeholders from HTML (not CSS hide).
html = re.sub(r"\s*<span class=\"cth-badge-example\">Example</span>", "", html)
html = re.sub(r"\s*<p class=\"cth-eyebrow\">Example</p>\n", "\n", html)

html = html.replace(
    '<p style="font-size:0.6em;margin-top:0.35rem;">https://datalab.cleantechhub.net/app/dataton-2026/index.html</p>',
    '<p class="cth-deck-url"><a href="https://datalab.cleantechhub.net/app/dataton-2026/index.html">datalab.cleantechhub.net/app/dataton-2026/</a></p>',
)
html = html.replace(
    '<p style="font-size:0.6em;margin:0.25rem 0 0;">gideon.blaauw@cleantechhub.net</p>',
    '<p class="cth-deck-email"><a href="mailto:gideon.blaauw@cleantechhub.net">gideon.blaauw@cleantechhub.net</a></p>',
)

html = re.sub(
    r'<p style="margin:0\.25rem 0 0;font-size:0\.9em;">',
    '<p class="cth-eco__desc">',
    html,
)

p.write_text(html)
PY

# Examples slide (after case-cards) — patched only; not in outline schema yet.
if ! grep -q 'cth-slide--examples-2026' "$IDX"; then
  python3 - "$IDX" <<'PY'
import pathlib, sys
p = pathlib.Path(sys.argv[1])
needle = (
    '  <aside class="notes">SPEAKER: No inventar rankings ni puntajes.</aside>\n'
    "</section>\n"
    '      <section class="cth-slide cth-slide--process"'
)
insert = """  <aside class="notes">SPEAKER: No inventar rankings ni puntajes.</aside>
</section>
      <section class="cth-slide cth-slide--examples-2026" data-cth-type="examples-2026">
  <div class="cth-slide__head"><h2 class="cth-title">Ejemplos del Datatón 2026</h2></div>
  <div class="cth-slide__body cth-video-duo">
    <figure class="cth-video-duo__cell">
      <div class="cth-example-media">
        <video class="cth-example-video" autoplay muted loop playsinline preload="metadata" poster="assets/video/kuo-mvp-poster.jpg">
          <source src="assets/video/kuo-mvp.mp4" type="video/mp4" />
        </video>
      </div>
      <figcaption class="cth-example-cap">KUO · MVP del clasificador (equipo ganador)</figcaption>
      <p class="cth-example-sub">MVP · clasificador inteligente de residuos</p>
    </figure>
    <figure class="cth-video-duo__cell cth-example-partner">
      <a class="cth-example-link" href="https://decks.cleantechhub.net/air4u-living-lab-map/" target="_blank" rel="noopener noreferrer">
        <div class="cth-example-media">
          <img class="cth-example-map-shot" src="assets/img/air4u-mapa.jpg" alt="" />
        </div>
      </a>
      <figcaption class="cth-example-cap">Air4U · mapa interactivo de calidad del aire (demo pública)</figcaption>
      <p class="cth-example-sub">Socio de innovación Datalab</p>
    </figure>
  </div>
  <aside class="notes">SPEAKER: KUO es ganador edición 1. Air4U: abrir la demo pública del mapa en nueva pestaña.</aside>
</section>
      <section class="cth-slide cth-slide--process"
"""
html = p.read_text()
if needle not in html:
    raise SystemExit("examples-2026 anchor not found in index.html")
p.write_text(html.replace(needle, insert, 1))
PY
fi

# Keep examples slide Air4U tile / media layout in sync when slide already exists.
python3 - "$IDX" <<'PY'
import pathlib, re, sys
p = pathlib.Path(sys.argv[1])
html = p.read_text()
marker = 'data-cth-type="examples-2026"'
if marker not in html:
    sys.exit(0)
body = """  <div class="cth-slide__body cth-video-duo">
    <figure class="cth-video-duo__cell">
      <div class="cth-example-media">
        <video class="cth-example-video" autoplay muted loop playsinline preload="metadata" poster="assets/video/kuo-mvp-poster.jpg">
          <source src="assets/video/kuo-mvp.mp4" type="video/mp4" />
        </video>
      </div>
      <figcaption class="cth-example-cap">KUO · MVP del clasificador (equipo ganador)</figcaption>
      <p class="cth-example-sub">MVP · clasificador inteligente de residuos</p>
    </figure>
    <figure class="cth-video-duo__cell cth-example-partner">
      <a class="cth-example-link" href="https://decks.cleantechhub.net/air4u-living-lab-map/" target="_blank" rel="noopener noreferrer">
        <div class="cth-example-media">
          <img class="cth-example-map-shot" src="assets/img/air4u-mapa.jpg" alt="" />
        </div>
      </a>
      <figcaption class="cth-example-cap">Air4U · mapa interactivo de calidad del aire (demo pública)</figcaption>
      <p class="cth-example-sub">Socio de innovación Datalab</p>
    </figure>
  </div>
  <aside class="notes">SPEAKER: KUO es ganador edición 1. Air4U: abrir la demo pública del mapa en nueva pestaña.</aside>"""
html = re.sub(
    r'<div class="cth-slide__body cth-video-duo">.*?</aside>',
    body,
    html,
    count=1,
    flags=re.DOTALL,
)
p.write_text(html)
PY

chmod +x "$ROOT/review/apply-deck-patches.sh"
echo "Patched $IDX"