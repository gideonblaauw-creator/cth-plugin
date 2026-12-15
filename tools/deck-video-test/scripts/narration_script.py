"""Canonical Spanish narration fed to Piper (source of truth for subtitle text)."""

from __future__ import annotations

SLIDES: list[tuple[str, str]] = [
    (
        "slide-1-cover",
        "Bienvenido a CleantechHUB. Somos un hub de innovación verde con sede en Bogotá. "
        "Conectamos programas, talento y datos para acelerar la transición climática en la región.",
    ),
    (
        "slide-2-programs",
        "En Programs reunimos convocatorias, mentorías y competencias como ClimateLaunchpad. "
        "Abrimos puertas para que equipos pasen de la idea al mercado con apoyo práctico y comunidad.",
    ),
    (
        "slide-3-growth",
        "Growth impulsa escalamiento: pilotos con aliados, métricas claras y rutas hacia inversión responsable. "
        "Acompañamos startups cuando necesitan crecer sin perder impacto.",
    ),
    (
        "slide-4-datalab-nexus",
        "Datalab convierte territorios y sensores en gemelos útiles para decisiones públicas. "
        "Nexus muestra el portafolio de startups y su impacto. Visítanos en cleantechhub punto net.",
    ),
]

SKIP_PHONEMES = frozenset({"^", "$", "_", " ", ""})


def tokenize_words(text: str) -> list[str]:
    import re

    return re.findall(r"\S+", text, flags=re.UNICODE)