#!/usr/bin/env python3
"""Export 1920×1080 landscape PDF from index.html?print (one page per slide)."""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

def prep_js(kpi: dict) -> str:
    import json

    data = json.dumps(kpi)
    return f"""
() => {{
  const data = {data};
  document.body.classList.add('print-all');
  document.querySelectorAll('[data-kpi]').forEach(el => {{
    const path = el.dataset.kpi.split('.');
    let v = data;
    for (const p of path) v = v && v[p];
    if (v != null) el.textContent = v;
  }});
  document.querySelectorAll('[data-kpi-text]').forEach(el => {{
    const path = el.dataset.kpiText.split('.');
    let v = data;
    for (const p of path) v = v && v[p];
    if (v != null) el.textContent = v;
  }});
  const facts = document.getElementById('kpi-facts');
  if (facts) {{
    const items = [
      {{ n: data.programme.executive_workshop_attendees, es: 'asistentes taller ejecutivo', en: 'executive workshop attendees' }},
      {{ n: '≥' + data.kpis_pilot.attendance_rate_pct + '%', es: 'asistencia meta', en: 'attendance target' }},
      {{ n: '≥' + data.kpis_pilot.sandbox_commitments_min, es: 'compromisos sandbox', en: 'sandbox commitments' }},
      {{ n: data.programme.pilot_end_users_q1, es: 'usuarios finales piloto Q1', en: 'Q1 pilot end users' }},
      {{ n: data.programme.sandbox_days_min + '–' + data.programme.sandbox_days_max, es: 'días sandbox', en: 'sandbox days' }},
      {{ n: '≥' + data.kpis_pilot.satisfaction_min + '/' + data.kpis_pilot.satisfaction_scale, es: 'satisfacción facilitación', en: 'facilitation satisfaction' }}
    ];
    facts.innerHTML = items.map(it => (
      '<div class="fact"><span class="num">' + it.n + '</span><span class="lbl lang-es">' + it.es +
      '</span><span class="lbl lang-en">' + it.en + '</span></div>'
    )).join('');
  }}
  document.querySelectorAll('*').forEach(el => {{
    el.style.setProperty('animation', 'none', 'important');
    el.style.setProperty('transition', 'none', 'important');
  }});
}}
"""


def ensure_playwright() -> None:
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
    except ImportError:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
        subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])


def main() -> None:
    import json

    deck = Path(__file__).resolve().parent.parent
    index = deck / "index.html"
    pdf_out = deck / "ac-transformacion-air4u-2026-12-11.pdf"
    kpi = json.loads((deck / "data" / "kpis.json").read_text(encoding="utf-8"))
    url = index.resolve().as_uri() + "?print"

    ensure_playwright()
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox", "--disable-gpu"])
        page = browser.new_page(viewport={"width": 1920, "height": 1080})
        page.goto(url, wait_until="networkidle")
        page.evaluate(prep_js(kpi))
        page.emulate_media(media="print")
        page.pdf(
            path=str(pdf_out),
            width="1920px",
            height="1080px",
            print_background=True,
            margin={"top": "0", "right": "0", "bottom": "0", "left": "0"},
            prefer_css_page_size=True,
        )
        browser.close()
    print("wrote", pdf_out)


if __name__ == "__main__":
    main()