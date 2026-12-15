#!/usr/bin/env python3
"""Build hyperframes index.html from slide_segments.json and deck content."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEG = json.loads((ROOT / "output/slide_segments.json").read_text(encoding="utf-8"))
HF = ROOT / "hyperframes-project/index.html"
total = SEG["timeline_duration_s"]

slides_meta = [
    ("slide-1-cover", "Innovación verde con impacto regional",
     "Hub de programas, datos y comunidad para acelerar soluciones climáticas en Colombia y la región.", "Información pública", []),
    ("slide-2-programs", "Programas y convocatorias",
     "Mentorías, competencias y rutas que conectan equipos con oportunidades reales de mercado.", "Programs",
     ["ClimateLaunchpad", "Mentoría", "Comunidad"]),
    ("slide-3-growth", "Escalamiento responsable",
     "Pilotos con aliados, métricas claras y acompañamiento para crecer con propósito climático.", "Growth", []),
    ("slide-4-datalab-nexus", "Datalab y Nexus",
     "Gemelos territoriales útiles para decisiones públicas y portafolio visible de startups.", "Datalab · Nexus",
     ["cleantechhub.net", "nexus.cleantechhub.net"]),
]

meta_by_id = {s["id"]: s for s in SEG["segments"]}

html_scenes = []
gsap_lines = []
for sid, h2, body, tag, pills in slides_meta:
    seg = meta_by_id[sid]
    start = float(seg["video_start"])
    dur = float(seg["video_duration"])
    pill_html = "".join(f'<span class="pill">{p}</span>' for p in pills)
    pills_block = f'<div class="pills">{pill_html}</div>' if pills else ""
    html_scenes.append(
        f"""
    <section id="{sid}" class="scene clip" data-start="{start:.3f}" data-duration="{dur:.3f}" data-track-index="1">
      <div class="inner">
        <p class="wordmark">Cleantech<strong>HUB</strong> <span class="city">· Bogotá</span></p>
        <span class="tag">{tag}</span>
        <div class="bar"></div>
        <h2>{h2}</h2>
        <p class="lead">{body}</p>
        {pills_block}
      </div>
    </section>"""
    )
    gsap_lines.append(f'    tl.fromTo("#{sid}", {{ opacity: 0 }}, {{ opacity: 1, duration: 0.45 }}, {start:.3f});')
    gsap_lines.append(
        f'    tl.to("#{sid}", {{ opacity: 0, duration: 0.35 }}, {start + dur - 0.4:.3f});'
    )

content = f"""<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=1280, height=720" />
  <title>CTH public overview — HyperFrames POC</title>
  <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.7/dist/gsap.min.js"></script>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Hind:wght@700&family=Open+Sans:wght@400;600&family=PT+Sans:wght@400;700&display=swap" rel="stylesheet">
  <style>
    * {{ margin: 0; padding: 0; box-sizing: border-box; }}
    body {{ overflow: hidden; background: #0C498A; font-family: "Open Sans", "PT Sans", sans-serif; }}
    .scene {{
      position: absolute; inset: 0; opacity: 0;
      background: linear-gradient(155deg, #FFFFFF 0%, #B2EEFA 55%, #69B5FA 130%);
      color: #0C498A;
    }}
    .inner {{
      height: 100%; padding: 48px 64px 56px;
      display: flex; flex-direction: column; justify-content: center;
      max-width: 1180px;
    }}
    .wordmark {{ font-family: "PT Sans", sans-serif; font-size: 34px; font-weight: 700; margin-bottom: 10px; }}
    .wordmark .city {{ font-weight: 600; color: #669348; }}
    .bar {{ height: 10px; width: 160px; background: #69B5FA; border-radius: 6px; margin: 8px 0 22px; }}
    .tag {{
      display: inline-block; align-self: flex-start;
      background: #9DC384; color: #0C498A;
      font-family: "PT Sans", sans-serif;
      font-weight: 700; padding: 10px 22px; border-radius: 999px; margin-bottom: 18px;
      font-size: 22px;
    }}
    h2 {{ font-family: Hind, "PT Sans", sans-serif; font-weight: 700; font-size: 58px; line-height: 1.12; margin-bottom: 22px; }}
    .lead {{ font-size: 32px; line-height: 1.4; max-width: 1050px; font-weight: 600; }}
    .pills {{ margin-top: 26px; display: flex; gap: 14px; flex-wrap: wrap; }}
    .pill {{ background: #669348; color: #fff; padding: 12px 22px; border-radius: 12px; font-weight: 700; font-size: 26px; }}
  </style>
</head>
<body>
  <div id="root" data-composition-id="cth-public-deck-poc" data-start="0" data-duration="{total:.3f}"
       data-width="1280" data-height="720" data-fps="30">
    <audio id="narration" src="assets/narration.wav" data-start="0" data-duration="{total:.3f}" data-volume="1"></audio>
{"".join(html_scenes)}
  </div>
  <script>
    const tl = gsap.timeline({{ paused: true }});
{chr(10).join(gsap_lines)}
    window.__timelines = window.__timelines || {{}};
    window.__timelines["cth-public-deck-poc"] = tl;
  </script>
</body>
</html>
"""
HF.write_text(content, encoding="utf-8")
print(f"Wrote {HF} duration={total:.3f}s")