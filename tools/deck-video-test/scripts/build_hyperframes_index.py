#!/usr/bin/env python3
"""Build hyperframes index.html from slide_segments.json and deck content."""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SEG = json.loads((ROOT / "output/slide_segments.json").read_text(encoding="utf-8"))
HF = ROOT / "hyperframes-project/index.html"
pad = SEG["slide_pad_s"]
total = SEG["timeline_duration_s"]

slides_meta = [
    ("slide-1-cover", "CleantechHUB · Bogotá", "Innovación verde con impacto regional",
     "Hub de programas, datos y comunidad para acelerar soluciones climáticas.", "Información pública", []),
    ("slide-2-programs", "Programs", "Programas y convocatorias",
     "Mentorías, competencias y rutas que conectan equipos con oportunidades reales.", "Programs",
     ["ClimateLaunchpad", "Mentoría", "Comunidad"]),
    ("slide-3-growth", "Growth", "Escalamiento responsable",
     "Pilotos con aliados, métricas claras y acompañamiento para crecer con propósito.", "Growth", []),
    ("slide-4-datalab-nexus", "Datalab · Nexus", "Datos y portafolio",
     "Gemelos territoriales y portafolio visible de startups en Nexus.", "Datalab · Nexus",
     ["cleantechhub.net", "nexus.cleantechhub.net"]),
]

# Map segment durations
dur_by_id = {s["id"]: s["duration"] for s in SEG["segments"]}

t = 0.0
scene_specs = []
for i, (sid, *rest) in enumerate(slides_meta):
    dur = dur_by_id[sid] + (pad if i < len(slides_meta) - 1 else 0)
    scene_specs.append((sid, t, dur, rest))
    t += dur

html_scenes = []
gsap_lines = []
for sid, start, dur, (kicker, h2, body, tag, pills) in scene_specs:
    pill_html = "".join(f'<span class="pill">{p}</span>' for p in pills)
    pills_block = f'<div class="pills">{pill_html}</div>' if pills else ""
    html_scenes.append(
        f"""
    <section id="{sid}" class="scene clip" data-start="{start:.3f}" data-duration="{dur:.3f}" data-track-index="1">
      <p class="wordmark">Cleantech<strong>HUB</strong></p>
      <span class="tag">{tag}</span>
      <h2>{h2}</h2>
      <p class="lead">{body}</p>
      {pills_block}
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
      position: absolute; inset: 0; padding: 64px 80px;
      background: linear-gradient(145deg, #FFFFFF 0%, #B2EEFA 100%);
      color: #0C498A; opacity: 0;
    }}
  .wordmark {{ font-size: 28px; margin-bottom: 12px; }}
    .tag {{
      display: inline-block; background: #9DC384; color: #0C498A;
      font-weight: 700; padding: 8px 18px; border-radius: 999px; margin-bottom: 24px;
    }}
    h2 {{ font-family: Hind, "PT Sans", sans-serif; font-size: 44px; margin-bottom: 16px; }}
    .lead {{ font-size: 26px; line-height: 1.45; max-width: 780px; }}
    .pills {{ margin-top: 28px; display: flex; gap: 12px; flex-wrap: wrap; }}
    .pill {{ background: #669348; color: #fff; padding: 10px 18px; border-radius: 10px; font-weight: 600; font-size: 24px; }}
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