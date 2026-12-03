#!/usr/bin/env bash
# Run after tools/reveal/outline.sh — patches toolkit placeholders for this slug only.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
IDX="$ROOT/index.html"

# Skin link (outline overwrites index.html); do not match speaker notes mentioning the skin file
if ! grep -q 'href="assets/datathon-skin.css"' "$IDX"; then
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
html = re.sub(r'<span class="cth-badge-example">Example</span>\s*', "", html)
html = re.sub(r'<p class="cth-eyebrow">Example</p>\s*', "", html)
html = html.replace(
    'style="font-size:0.6em;margin-top:0.35rem;"',
    'class="cth-deck-url"',
)
html = html.replace(
    'style="font-size:0.6em;margin:0.25rem 0 0;"',
    'class="cth-deck-email"',
)
html = re.sub(
    r'<p style="font-size:0\.6em;">([^<]+)</p>',
  lambda m: f'<p class="cth-deck-url">{m.group(1)}</p>',
    html,
)

html = re.sub(r'<div class="cth-qr">Example QR</div>\s*', "", html)
html = re.sub(
    r'<div class="cth-qr">Example QR</div>\s*<p class="cth-deck-url">[^<]+</p>',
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

video_slide = """<section class="cth-slide cth-slide--datathon-examples" data-cth-type="datathon-examples">
  <div class="cth-slide__head"><h2 class="cth-title">Ejemplos del Datatón 2026</h2></div>
  <div class="cth-slide__body cth-video-row">
    <figure class="cth-video-tile">
      <div class="cth-media-box">
        <video class="cth-deck-video" src="assets/video/kuo-mvp.mp4" poster="assets/video/kuo-mvp-poster.jpg" controls muted loop playsinline preload="metadata" aria-label="KUO MVP del clasificador"></video>
      </div>
      <figcaption class="cth-video-caption">KUO · MVP del clasificador (equipo ganador)</figcaption>
      <p class="cth-video-sub">MVP · clasificador inteligente de residuos</p>
    </figure>
    <figure class="cth-video-tile">
      <div class="cth-media-box">
        <video class="cth-deck-video" src="assets/video/air4u-pluma.mp4" poster="assets/video/air4u-pluma-poster.jpg" controls muted loop playsinline preload="metadata" aria-label="Air4U simulación de pluma de calidad del aire"></video>
      </div>
      <figcaption class="cth-video-caption">Air4U · simulación de pluma de calidad del aire (ilustrativa)</figcaption>
      <p class="cth-video-map-link"><a href="https://decks.cleantechhub.net/air4u-living-lab-map/" target="_blank" rel="noopener noreferrer">Ver demo interactiva del mapa →</a></p>
    </figure>
  </div>
  <aside class="notes">KUO: KUO_Pitch_Dataton-2.pptx. Air4U: video local redactado; mapa interactivo en pestaña nueva (solo enlace).</aside>
</section>"""

html = re.sub(
    r'<section class="cth-slide cth-slide--section-title[\s\S]*?Ejemplos del Datatón 2026[\s\S]*?</section>',
    video_slide,
    html,
    count=1,
)

html = re.sub(
    r'<section class="cth-slide cth-slide--datathon-examples[\s\S]*?</section>',
    video_slide,
    html,
    count=1,
)

toggle = """<script id="cth-deck-video-toggle">
(function () {
  document.querySelectorAll(".cth-slide--datathon-examples .cth-deck-video").forEach(function (v) {
    v.addEventListener("click", function (e) {
      if (e.target === v) {
        if (v.paused) v.play();
        else v.pause();
      }
    });
  });
})();
</script>"""
if 'id="cth-deck-video-toggle"' not in html:
    html = html.replace("</body>", toggle + "\n</body>", 1)

p.write_text(html)
PY

chmod +x "$ROOT/review/apply-deck-patches.sh"
echo "Patched $IDX"