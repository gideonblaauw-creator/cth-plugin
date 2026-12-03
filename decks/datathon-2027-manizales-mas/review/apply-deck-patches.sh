#!/usr/bin/env bash
# Ejecutar después de tools/reveal/outline.sh — solo este slug.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IDX="$ROOT/index.html"

if ! grep -q 'deck-skin.css' "$IDX"; then
  sed -i 's|id="theme" />|id="theme" />\n  <link rel="stylesheet" href="assets/deck-skin.css" id="deck-skin" />|' "$IDX"
fi

python3 - "$IDX" <<'PY'
import re, pathlib
p = pathlib.Path(__import__("sys").argv[1])
html = p.read_text()

icons = [
    ("Resiliencia urbana (POT / inundación)", "assets/icons/ambiental.svg"),
    ("Estabilidad de laderas (ATG)", "assets/icons/rural.svg"),
    ("Demografía por comunas", "assets/icons/ciudadana.svg"),
    ("Series departamentales (Caldata)", "assets/icons/mercado.svg"),
    ("Café y paisaje · Eje Cafetero", "assets/icons/rural.svg"),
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

html = re.sub(
    r'<div class="cth-panel cth-case-card">\s*<div class="cth-ph-img">Example</div>\s*',
    '<div class="cth-panel cth-case-card">\n      ',
    html,
)

html = re.sub(r'<p class="cth-eyebrow">Example</p>\s*', "", html)
html = re.sub(r'<span class="cth-badge-example">Example</span>\s*', "", html)
html = re.sub(r'\s*<div class="cth-ph-img">Example</div>\n', "\n", html)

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

html = html.replace("font-size:0.6em", "font-size:24px")

cal_url = (
    "https://calendar.google.com/calendar/appointments/schedules/"
    "AcZssZ0Zkts6WVj-ETWmyXszUkdBN8HCJ33uRIM5P0yGC8iTOEnt6-P8Jp5IkMoW2cu_4awViwBH1tvA"
)
chip = f'<a class="cth-link-chip" href="{cal_url}">Agendar 30 min</a>'
html = html.replace('<span class="cth-link-chip">Agendar 30 min</span>', chip, 1)

html = re.sub(
    r'<img src="assets/vitrina-showcase-composite\.webp"[^>]*style="[^"]*object-fit:cover[^"]*"',
    '<img src="assets/vitrina-showcase-composite.webp" alt="" class="cth-ph-img" style="min-height:3rem;object-fit:contain;"',
    html,
    count=1,
)

examples = """
      <section class="cth-slide cth-slide--datathon-examples" data-cth-type="datathon-examples">
  <div class="cth-slide__head"><h2 class="cth-title">Ejemplos del Datatón 2026</h2></div>
  <div class="cth-slide__body cth-datathon-examples">
    <div class="cth-datathon-examples__grid">
      <figure class="cth-video-tile">
        <video class="cth-video-tile__media" src="assets/video/kuo-mvp.mp4" poster="assets/video/kuo-mvp-poster.jpg" muted loop playsinline autoplay preload="metadata" aria-label="KUO MVP clasificador de residuos"></video>
        <figcaption class="cth-video-tile__caption"><strong>KUO</strong> · MVP del clasificador (equipo ganador)<br><span class="cth-video-tile__sub">MVP · clasificador inteligente de residuos</span></figcaption>
      </figure>
    </div>
  </div>
  <aside class="notes">Demo KUO ganador Edición 1. Vídeo en bucle sin audio. Segunda demo Air4U no incluida: marcas de cliente en el archivo fuente.</aside>
</section>
""".strip(
    "\n"
)

proc_open = '<section class="cth-slide cth-slide--process" data-cth-type="process">'
if "cth-slide--datathon-examples" not in html and proc_open in html:
    html = html.replace(proc_open, examples + "\n      " + proc_open, 1)

p.write_text(html)
PY

chmod +x "$ROOT/review/apply-deck-patches.sh"
echo "Patched $IDX"