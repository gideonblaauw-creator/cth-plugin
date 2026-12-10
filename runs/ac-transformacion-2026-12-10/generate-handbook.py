#!/usr/bin/env python3
"""Build AC-07 Workshop Handbook HTML (CTH Manual de Marca Jan 2024) and PDF."""
from __future__ import annotations

import asyncio
import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
REPO = ROOT.parents[1]
FONTS = REPO / "decks/cth-estrategia-2027/assets/fonts"
BRAND = Path("/cursor/stores/bot/cth-brand")
LETTERHEAD_DIR = ROOT / "letterhead"
HEADER_BAND = LETTERHEAD_DIR / "CTH_header_band.png"
FOOTER_BAND = LETTERHEAD_DIR / "CTH_footer_band.png"
HEADER_CROP = (0, 0, 1275, 290)
FOOTER_CROP = (0, 1595, 1275, 1650)
MD_PATH = ROOT / "AC-07-Workshop-Handbook-ES.md"
HTML_PATH = ROOT / "AC-07-Workshop-Handbook-ES.html"
PDF_PATH = ROOT / "AC-07-Workshop-Handbook-ES.pdf"

DUAL_MATERIALITY_SVG = """<svg class="dm-matrix" viewBox="0 0 560 460" role="img" aria-label="Matriz de doble materialidad">
  <title>Matriz de doble materialidad</title>
  <rect width="560" height="460" fill="#FFFFFF"/>
  <text x="280" y="28" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="15" font-weight="700" fill="#0C498A">Matriz dual de materialidad</text>
  <!-- Plot area -->
  <rect x="88" y="52" width="380" height="340" fill="#FFFFFF" stroke="#0C498A" stroke-width="2"/>
  <!-- Quadrant fills -->
  <rect x="88" y="52" width="190" height="170" fill="#B2EEFA" opacity="0.45"/>
  <rect x="278" y="52" width="190" height="170" fill="#9DC384" opacity="0.55"/>
  <rect x="88" y="222" width="190" height="170" fill="#FFFFFF"/>
  <rect x="278" y="222" width="190" height="170" fill="#69B5FA" opacity="0.35"/>
  <!-- Threshold lines -->
  <line x1="278" y1="52" x2="278" y2="392" stroke="#0C498A" stroke-width="2" stroke-dasharray="8 6"/>
  <line x1="88" y1="222" x2="468" y2="222" stroke="#0C498A" stroke-width="2" stroke-dasharray="8 6"/>
  <!-- Priority zone highlight -->
  <rect x="278" y="52" width="190" height="170" fill="none" stroke="#669348" stroke-width="3"/>
  <text x="373" y="118" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="12" font-weight="700" fill="#0C498A">Zona de prioridad</text>
  <text x="373" y="136" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="11" fill="#334155">Doble materialidad</text>
  <!-- Zone labels -->
  <text x="183" y="130" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="10" fill="#1A2332">Alto impacto</text>
  <text x="183" y="145" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="10" fill="#1A2332">Impacto financiero bajo</text>
  <text x="373" y="300" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="10" fill="#1A2332">Alto impacto financiero</text>
  <text x="373" y="315" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="10" fill="#1A2332">Impacto socioambiental bajo</text>
  <text x="183" y="300" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="10" fill="#334155">Por debajo de umbrales</text>
  <!-- Axes labels -->
  <text x="278" y="430" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="13" font-weight="700" fill="#0C498A">Materialidad financiera (outside-in)</text>
  <text transform="rotate(-90 42 222)" x="42" y="222" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="13" font-weight="700" fill="#0C498A">Materialidad de impacto (inside-out)</text>
  <!-- Axis ticks -->
  <text x="88" y="408" font-family="Open Sans, sans-serif" font-size="9" fill="#334155">Bajo</text>
  <text x="448" y="408" text-anchor="end" font-family="Open Sans, sans-serif" font-size="9" fill="#334155">Alto</text>
  <text x="72" y="396" font-family="Open Sans, sans-serif" font-size="9" fill="#334155">Bajo</text>
  <text x="72" y="68" font-family="Open Sans, sans-serif" font-size="9" fill="#334155">Alto</text>
  <text x="278" y="408" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="9" fill="#669348">Umbral</text>
  <text x="76" y="222" text-anchor="middle" font-family="Open Sans, sans-serif" font-size="9" fill="#669348">Umbral</text>
</svg>"""

DOUBLE_MATERIALITY_BLOCK = f"""
<section class="dm-workshop page-break avoid-break" id="taller-doble-materialidad">
  <h2>7.5 Taller práctico: Identificación de Doble Materialidad</h2>
  <p class="dm-meta"><span class="tag">3 h – 3 h 20 min</span> <span class="tag tag--sky">Interfuncional</span> Finanzas · Operaciones · Riesgos · Sostenibilidad</p>
  <div class="callout">
    <p>La <strong>doble materialidad</strong> evalúa los temas de sostenibilidad desde dos perspectivas:</p>
    <ul>
      <li><strong>Materialidad de impacto</strong> (<em>inside-out</em>): cómo la empresa afecta a las personas y al medio ambiente.</li>
      <li><strong>Materialidad financiera</strong> (<em>outside-in</em>): cómo los riesgos y oportunidades de sostenibilidad afectan los flujos de caja, la valoración y el costo de capital de la empresa.</li>
    </ul>
    <p>Diseñado para ejecutarse de forma interfuncional con equipos de <strong>finanzas, operaciones, riesgos y sostenibilidad</strong>.</p>
  </div>
  <figure class="dm-figure matrix-wrap avoid-break">{DUAL_MATERIALITY_SVG}</figure>
  <div class="exercise step-card">
    <h3><span class="ex-n">1</span> Mapear la cadena de valor y los puntos de contacto con grupos de interés</h3>
    <p class="ex-meta"><strong>30–40 minutos</strong> · <span class="tag">Línea base interfuncional</span></p>
    <p>Dibujar la cadena de valor de extremo a extremo (muro o tablero digital) cubriendo aguas arriba (<em>upstream</em>: materias primas, proveedores tier-1 y tier-2), operaciones propias (instalaciones, fuerza laboral, I+D) y aguas abajo (<em>downstream</em>: distribución, uso del producto, fin de vida).</p>
    <p><strong>Acción:</strong> etiquetar cada etapa con los grupos de interés afectados (trabajadores, comunidades locales, clientes, reguladores, financiadores).</p>
    <p><strong>Salida:</strong> mapa compartido de cadena de valor que evita omitir emisiones/impactos de Alcance 3 o aguas abajo.</p>
  </div>
  <div class="exercise step-card">
    <h3><span class="ex-n">2</span> Construir la lista larga de temas de sostenibilidad (IROs)</h3>
    <p class="ex-meta"><strong>30 minutos</strong> · <span class="tag">Generación de temas</span></p>
    <p>Traducir el mapa de cadena de valor en temas candidatos de sostenibilidad e <strong>IROs</strong> específicos (<em>Impactos, Riesgos y Oportunidades</em>), agrupados en ambiental, social y gobernanza.</p>
    <p><strong>Acción:</strong> escribir cada candidato en una tarjeta con un enunciado verbo-sustantivo (p. ej., <em>«Extracción de agua en cuencas de proveedores con estrés hídrico»</em> en lugar de solo <em>«Agua»</em>).</p>
    <p><strong>Salida:</strong> lista larga depurada de 20–35 temas e IROs concretos listos para puntuar.</p>
  </div>
  <div class="exercise step-card">
    <h3><span class="ex-n">3</span> Puntuar la materialidad de impacto (Inside-Out)</h3>
    <p class="ex-meta"><strong>45 minutos</strong> · <span class="tag">Severidad, probabilidad y remediabilidad</span></p>
    <p>Evaluar cuán severa y probable es la afectación de cada tema sobre personas o medio ambiente (impactos reales y potenciales, positivos y negativos).</p>
    <p><strong>Acción:</strong> puntuar cada IRO en <strong>escala</strong> (severidad del efecto), <strong>alcance</strong> (amplitud o irreversibilidad) y <strong>probabilidad</strong> de ocurrencia, anotando si los impactos negativos son remediables.</p>
    <p><strong>Salida:</strong> lista priorizada de temas materiales por impacto (recordando que impactos graves en derechos humanos o medio ambiente pueden ser materiales aun con baja probabilidad).</p>
  </div>
  <div class="exercise step-card">
    <h3><span class="ex-n">4</span> Puntuar la materialidad financiera (Outside-In)</h3>
    <p class="ex-meta"><strong>45 minutos</strong> · <span class="tag">Lente financiero y de riesgos</span></p>
    <p>Evaluar cómo los riesgos y oportunidades de sostenibilidad pueden afectar la posición financiera, el desempeño financiero y el acceso a capital en horizontes de corto, mediano y largo plazo.</p>
    <p><strong>Acción:</strong> emparejar líderes de sostenibilidad con finanzas, legal y riesgos para estimar <strong>magnitud</strong> (impacto potencial en ingresos, costos operativos, deterioro de activos, litigios o costos de seguros/financiamiento) y <strong>probabilidad</strong>.</p>
    <p><strong>Salida:</strong> lista priorizada de temas financieramente materiales anclados en canales concretos de transmisión financiera.</p>
  </div>
  <div class="exercise step-card">
    <h3><span class="ex-n">5</span> Graficar la matriz dual y someter a prueba los umbrales</h3>
    <p class="ex-meta"><strong>30–40 minutos</strong> · <span class="tag">Alineación y aprobación de gobierno</span></p>
    <p>Graficar cada tema en ambos ejes (materialidad de impacto y materialidad financiera) y examinar los casos límite cerca de los umbrales de materialidad.</p>
    <p><strong>Acción:</strong> debatir temas que puntúan alto en un solo eje (p. ej., alto impacto socioambiental con bajo impacto financiero de corto plazo, o viceversa) para confirmar por qué entran o quedan fuera del alcance.</p>
    <p><strong>Salida:</strong> lista borrador de materialidad, criterio claro de umbrales y supuestos documentados para auditoría y revisión ejecutiva.</p>
  </div>
</section>
"""


def b64_file(path: Path) -> str:
    return base64.standard_b64encode(path.read_bytes()).decode("ascii")


def ensure_letterhead_bands() -> tuple[Path, Path]:
    """Crop full-page letterhead PNGs to content bands only (PIL)."""
    try:
        from PIL import Image
    except ImportError:
        import subprocess

        subprocess.check_call([sys.executable, "-m", "pip", "install", "pillow", "-q"])
        from PIL import Image

    LETTERHEAD_DIR.mkdir(parents=True, exist_ok=True)
    src_header = BRAND / "CTH_header.png"
    src_footer = BRAND / "CTH_footer.png"
    if not HEADER_BAND.exists() or HEADER_BAND.stat().st_mtime < src_header.stat().st_mtime:
        Image.open(src_header).crop(HEADER_CROP).save(HEADER_BAND, optimize=True)
    if not FOOTER_BAND.exists() or FOOTER_BAND.stat().st_mtime < src_footer.stat().st_mtime:
        Image.open(src_footer).crop(FOOTER_CROP).save(FOOTER_BAND, optimize=True)
    return HEADER_BAND, FOOTER_BAND


def font_face(weight: int, filename: str) -> str:
    data = b64_file(FONTS / filename)
    return f"""
@font-face {{
  font-family: "Open Sans";
  font-weight: {weight};
  font-style: normal;
  font-display: swap;
  src: url(data:font/woff2;base64,{data}) format("woff2");
}}"""


def partner_sanitize(text: str) -> str:
    text = re.sub(r"\[PENDIENTE[^\]]*\]", "Por acordar en planificación", text)
    text = re.sub(r"`not_[a-z0-9]+`", "nota de reunión interna", text)
    text = re.sub(r"Granola `[^`]+`", "nota de reunión", text)
    text = re.sub(r"Calendar `[^`]+`", "calendario interno", text)
    text = re.sub(r"\bAC-\d{2}\b", "", text)
    text = re.sub(r"\bAM-\d{2}\b", "planificación conjunta", text)
    text = re.sub(r"\bORC-[^\s]+", "", text)
    text = re.sub(r"\bbc-[a-z0-9]+\b", "", text, flags=re.I)
    text = re.sub(r"https?://[^\s\)>]+", "", text)
    text = re.sub(r"github\.com[^\s\)|`]*", "", text, flags=re.I)
    text = re.sub(r"monday\.com[^\s\)]*", "", text, flags=re.I)
    text = re.sub(r"Ramas? `cursor/[^`]+`", "documentación de planificación interna", text)
    text = re.sub(r"`cursor/[^`]+`", "documentación interna", text)
    return text


def inline_md(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"\*(.+?)\*", r"<em>\1</em>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    return text


def md_to_html_body(md: str) -> str:
    md = partner_sanitize(md)
    if "## 1." in md:
        md = md[md.index("## 1.") :]
    lines = md.splitlines()
    out: list[str] = []
    i = 0
    skip_sources = False
    while i < len(lines):
        line = lines[i]
        if line.strip() == "## SOURCES":
            skip_sources = True
            i += 1
            continue
        if skip_sources:
            if line.startswith("## ") and "SOURCES" not in line:
                skip_sources = False
            else:
                i += 1
                continue
        if line.startswith("### 7.5 "):
            out.append(DOUBLE_MATERIALITY_BLOCK)
            i += 1
            while i < len(lines) and not lines[i].startswith("## 8."):
                i += 1
            continue
        if line.startswith("# "):
            out.append(f"<h1>{inline_md(line[2:].strip())}</h1>")
        elif line.startswith("## "):
            title = line[3:].strip()
            if title.startswith("14. Checklist"):
                out.append('<div class="page-break"></div>')
            out.append(f"<h2>{inline_md(title)}</h2>")
        elif line.startswith("### "):
            out.append(f"<h3>{inline_md(line[4:].strip())}</h3>")
        elif line.strip() == "---":
            out.append('<hr class="soft"/>')
        elif line.startswith("> "):
            block = []
            while i < len(lines) and lines[i].startswith("> "):
                block.append(inline_md(lines[i][2:].strip()))
                i += 1
            out.append('<blockquote class="draft-note">' + "<br/>".join(block) + "</blockquote>")
            continue
        elif line.strip().startswith("|") and i + 1 < len(lines) and re.match(r"^\|[-| :]+\|", lines[i + 1]):
            rows = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                if re.match(r"^\|[-| :]+\|", lines[i]):
                    i += 1
                    continue
                cells = [inline_md(c.strip()) for c in lines[i].strip().strip("|").split("|")]
                rows.append(cells)
                i += 1
            if rows:
                head = rows[0]
                body = rows[1:]
                out.append('<table class="data avoid-break"><thead><tr>')
                for c in head:
                    out.append(f"<th>{c}</th>")
                out.append("</tr></thead><tbody>")
                for row in body:
                    out.append("<tr>")
                    for c in row:
                        out.append(f"<td>{c}</td>")
                    out.append("</tr>")
                out.append("</tbody></table>")
            continue
        elif line.startswith("```"):
            lang = line[3:].strip()
            i += 1
            block = []
            while i < len(lines) and not lines[i].startswith("```"):
                block.append(lines[i])
                i += 1
            out.append(f'<pre class="flow"><code>{"".join(block)}</code></pre>')
        elif line.startswith("- "):
            out.append("<ul>")
            while i < len(lines) and lines[i].startswith("- "):
                out.append(f"<li>{inline_md(lines[i][2:].strip())}</li>")
                i += 1
            out.append("</ul>")
            continue
        elif re.match(r"^\d+\. ", line):
            out.append("<ol>")
            while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                out.append(f"<li>{inline_md(re.sub(r'^\\d+\\. ', '', lines[i]))}</li>")
                i += 1
            out.append("</ol>")
            continue
        elif line.strip():
            out.append(f"<p>{inline_md(line.strip())}</p>")
        i += 1
    return "\n".join(out)


def build_html() -> str:
    md = MD_PATH.read_text(encoding="utf-8")
    body = md_to_html_body(md)
    ensure_letterhead_bands()
    header_b64 = b64_file(HEADER_BAND)
    footer_b64 = b64_file(FOOTER_BAND)
    css_faces = font_face(400, "open-sans-latin-400-normal.woff2")
    css_faces += font_face(600, "open-sans-latin-600-normal.woff2")
    css_faces += font_face(700, "open-sans-latin-700-normal.woff2")

    return f"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>Manual del Taller de Datos de Sostenibilidad</title>
<style>
{css_faces}
:root {{
  --cth-deep: #0C498A;
  --cth-cyan: #B2EEFA;
  --cth-green-soft: #9DC384;
  --cth-green-deep: #669348;
  --cth-sky: #69B5FA;
  --cth-white: #FFFFFF;
  --cth-ink: #1A2332;
  --cth-ink-muted: #334155;
}}
* {{ box-sizing: border-box; }}
html, body {{
  margin: 0;
  padding: 0;
  font-family: "Open Sans", sans-serif;
  font-size: 10.5pt;
  line-height: 1.55;
  color: var(--cth-ink);
  background: var(--cth-white);
}}
@page {{ margin: 0; size: A4 portrait; }}
@media print {{
  html, body {{ width: 210mm; }}
  body {{
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }}
  .page-break {{ page-break-before: always; }}
  .avoid-break {{ page-break-inside: avoid; }}
}}
.cth-print-header,
.cth-print-footer {{
  position: fixed;
  left: 0;
  right: 0;
  width: 210mm;
  z-index: 5;
  margin: 0;
  padding: 0;
  line-height: 0;
}}
.cth-print-header {{
  top: 0;
}}
.cth-print-footer {{
  bottom: 0;
}}
.cth-print-header img,
.cth-print-footer img {{
  width: 210mm;
  max-width: 100%;
  height: auto;
  display: block;
}}
table.print-shell {{
  width: 100%;
  border-collapse: collapse;
  border-spacing: 0;
  table-layout: fixed;
}}
.print-shell thead {{
  display: table-header-group;
}}
.print-shell tfoot {{
  display: table-footer-group;
}}
.print-shell tbody {{
  display: table-row-group;
}}
.header-spacer,
.footer-spacer {{
  padding: 0;
  margin: 0;
  border: none;
  background: transparent;
  line-height: 0;
  font-size: 0;
  vertical-align: top;
}}
.header-spacer {{
  height: 50mm;
}}
.footer-spacer {{
  height: 18mm;
}}
.interior-cell {{
  padding: 0 14mm;
  vertical-align: top;
}}
.step-card,
.callout,
.matrix-wrap,
.dm-figure,
.exercise {{
  break-inside: avoid;
  page-break-inside: avoid;
}}
table.data tr {{
  break-inside: avoid;
  page-break-inside: avoid;
}}
.cover {{
  position: relative;
  z-index: 20;
  box-sizing: border-box;
  width: 210mm;
  min-height: 297mm;
  height: 297mm;
  max-height: 297mm;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 24mm 18mm;
  margin: 0;
  page-break-after: always;
  break-after: page;
  background: linear-gradient(165deg, var(--cth-cyan) 0%, var(--cth-white) 42%, var(--cth-sky) 100%);
}}
.cover h1 {{
  font-size: 26pt;
  color: var(--cth-deep);
  margin: 0 0 12mm;
  line-height: 1.15;
}}
.cover .partners {{
  font-size: 13pt;
  color: var(--cth-ink-muted);
  margin-bottom: 8mm;
}}
.cover .badge {{
  display: inline-block;
  background: var(--cth-deep);
  color: var(--cth-white);
  font-weight: 700;
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 9pt;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}}
h1, h2, h3 {{ color: var(--cth-deep); font-weight: 700; }}
h2 {{
  font-size: 14pt;
  margin: 1.2em 0 0.5em;
  padding-left: 10px;
  border-left: 4px solid var(--cth-green-deep);
}}
h3 {{ font-size: 11.5pt; margin: 0.9em 0 0.4em; }}
p {{ margin: 0.45em 0; color: var(--cth-ink-muted); }}
strong {{ color: var(--cth-ink); }}
blockquote.draft-note {{
  margin: 1em 0;
  padding: 12px 14px;
  background: rgba(178, 238, 250, 0.35);
  border-left: 4px solid var(--cth-sky);
  color: var(--cth-ink);
  font-size: 9.5pt;
}}
hr.soft {{ border: none; border-top: 2px solid var(--cth-green-soft); margin: 1.5em 0; }}
table.data {{
  width: 100%;
  border-collapse: collapse;
  margin: 0.6em 0 1em;
  font-size: 9pt;
}}
table.data th {{
  background: var(--cth-deep);
  color: var(--cth-white);
  text-align: left;
  padding: 8px 10px;
}}
table.data td {{
  border-top: 1px solid var(--cth-cyan);
  padding: 7px 10px;
  vertical-align: top;
}}
pre.flow {{
  background: var(--cth-cyan);
  color: var(--cth-deep);
  padding: 12px;
  border-radius: 8px;
  font-size: 8.5pt;
  line-height: 1.45;
  overflow-x: auto;
}}
code {{
  background: rgba(178, 238, 250, 0.5);
  padding: 1px 4px;
  border-radius: 3px;
  font-size: 0.92em;
}}
.dm-workshop .callout {{
  background: rgba(157, 195, 132, 0.25);
  border: 1px solid var(--cth-green-soft);
  border-radius: 10px;
  padding: 12px 14px;
  margin: 1em 0;
}}
.dm-meta {{ margin-bottom: 0.8em; }}
.tag {{
  display: inline-block;
  background: var(--cth-green-soft);
  color: var(--cth-deep);
  font-size: 8.5pt;
  font-weight: 600;
  padding: 3px 10px;
  border-radius: 999px;
  margin-right: 6px;
}}
.tag--sky {{ background: var(--cth-sky); }}
.dm-figure {{
  margin: 1em 0;
  text-align: center;
}}
.dm-matrix {{ width: 100%; max-width: 520px; height: auto; }}
.exercise {{
  border: 1px solid var(--cth-cyan);
  border-radius: 10px;
  padding: 12px 14px;
  margin: 12px 0;
  background: var(--cth-white);
}}
.exercise h3 {{
  margin-top: 0;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  font-size: 11pt;
}}
.ex-n {{
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--cth-deep);
  color: var(--cth-white);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10pt;
}}
.ex-meta {{ font-size: 9pt; margin-bottom: 6px; }}
</style>
</head>
<body>
<div class="cth-print-header" aria-hidden="true">
  <img alt="" src="data:image/png;base64,{header_b64}"/>
</div>
<div class="cth-print-footer" aria-hidden="true">
  <img alt="" src="data:image/png;base64,{footer_b64}"/>
</div>
<section class="cover">
  <p class="badge">CleantechHUB · AC Transformación · Manual del taller</p>
  <h1>Manual del Taller de Datos de Sostenibilidad</h1>
  <p class="partners"><strong>CleantechHUB (Datalab)</strong> × Air4U × AC Transformación</p>
  <p>Guía de facilitación · Español · {__import__('datetime').date.today().strftime('%d %b %Y')}</p>
</section>
<table class="print-shell">
  <thead>
    <tr><td class="header-spacer"></td></tr>
  </thead>
  <tfoot>
    <tr><td class="footer-spacer"></td></tr>
  </tfoot>
  <tbody>
    <tr>
      <td class="interior-cell">
{body}
      </td>
    </tr>
  </tbody>
</table>
</body>
</html>"""


async def html_to_pdf(html_path: Path, pdf_path: Path) -> None:
    try:
        from playwright.async_api import async_playwright
    except ImportError:
        import subprocess

        subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
        subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])
        from playwright.async_api import async_playwright

    abs_html = html_path.resolve()
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True, args=["--no-sandbox", "--disable-gpu"])
        page = await browser.new_page()
        await page.goto(f"file://{abs_html}", wait_until="networkidle")
        await page.wait_for_timeout(800)
        await page.pdf(
            path=str(pdf_path),
            format="A4",
            margin={"top": "0mm", "right": "0mm", "bottom": "0mm", "left": "0mm"},
            print_background=True,
            prefer_css_page_size=True,
        )
        await browser.close()


def sha256_path(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> None:
    html = build_html()
    HTML_PATH.write_text(html, encoding="utf-8")
    asyncio.run(html_to_pdf(HTML_PATH, PDF_PATH))
    print(f"Wrote {HTML_PATH}")
    print(f"Wrote {PDF_PATH} ({PDF_PATH.stat().st_size} bytes)")
    print(f"sha256 pdf: {sha256_path(PDF_PATH)}")


if __name__ == "__main__":
    main()