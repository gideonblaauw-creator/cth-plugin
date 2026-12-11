#!/usr/bin/env python3
"""Generate Bokeh chart bundles + PNG fallbacks for REIN year-in-review tryout deck."""
from __future__ import annotations

import json
from pathlib import Path

from bokeh.embed import components, file_html
from bokeh.io import export_png
from bokeh.models import ColumnDataSource, HoverTool, NumeralTickFormatter, Range1d
from bokeh.plotting import figure
from bokeh.resources import INLINE
from bokeh.transform import factor_cmap

ROOT = Path(__file__).resolve().parents[1]
CHARTS = ROOT / "assets" / "charts"
LIB = ROOT / "assets" / "lib"

REIN_GREEN = "#335D4F"
REIN_ORANGE = "#FF6633"
REIN_TEXT = "#222A27"
REIN_GRAY = "#5F6663"
REIN_PALETTE = [REIN_GREEN, REIN_ORANGE, "#5F8F7A", "#C9D6D1", "#1B4332", REIN_GRAY]


def _theme(p: figure) -> figure:
    p.background_fill_color = "#FFFFFF"
    p.border_fill_color = "#FFFFFF"
    p.outline_line_color = None
    p.grid.grid_line_color = "#E8EEEB"
    p.axis.axis_line_color = REIN_GRAY
    p.axis.major_label_text_color = REIN_TEXT
    p.axis.major_label_text_font_size = "11px"
    p.title.text_color = REIN_GREEN
    p.title.text_font_size = "14px"
    return p


def chart_hub_applicant_targets():
    """Per-hub convocatoria targets (sourced); portfolio counts are PENDIENTE on slide."""
    hubs = [
        "Colombia",
        "Perú",
        "Guatemala",
        "Costa Rica",
        "El Salvador",
    ]
    # Target applicants per hub — REIN academic-city proposal programs timeline.
    values = [15, 15, 15, 15, 15]
    source = ColumnDataSource(data=dict(hub=hubs, applicants=values))
    p = figure(
        x_range=hubs,
        height=320,
        width=520,
        toolbar_location="above",
        tools="pan,wheel_zoom,box_zoom,reset,save",
        title="Convocatoria targets by active hub (applicants per hub)",
    )
    _theme(p)
    p.vbar(
        x="hub",
        top="applicants",
        width=0.65,
        source=source,
        fill_color=factor_cmap("hub", REIN_PALETTE, hubs),
        line_color=None,
        hover_color=REIN_ORANGE,
    )
    p.y_range = Range1d(0, 18)
    p.yaxis.axis_label = "Target applicants (sourced)"
    p.add_tools(
        HoverTool(
            tooltips=[
                ("Hub", "@hub"),
                ("Target applicants", "@applicants"),
            ]
        )
    )
    return p, "hub-targets"


def chart_featured_capital():
    """Only sourced grant amount in repo; other ventures marked pending in data."""
    ventures = ["Goliath Robotics", "Farmio", "Translight Solar", "Waakye"]
    capital_usd = [80000, None, None, None]
    labels = ["80,000", "PENDIENTE", "PENDIENTE", "PENDIENTE"]
    display = [80, 0.15, 0.15, 0.15]  # tiny stub bars for pending (not numeric claims)
    source = ColumnDataSource(
        data=dict(
            venture=ventures,
            capital_usd=capital_usd,
            label=labels,
            display=display,
        )
    )
    p = figure(
        y_range=ventures,
        height=300,
        width=520,
        toolbar_location="above",
        tools="pan,wheel_zoom,box_zoom,reset,save",
        title="Featured venture grants (USD, sourced only)",
    )
    _theme(p)
    p.hbar(
        y="venture",
        right="display",
        height=0.55,
        source=source,
        fill_color=factor_cmap("venture", REIN_PALETTE, ventures),
        line_color=None,
    )
    p.x_range = Range1d(0, 90)
    p.xaxis.formatter = NumeralTickFormatter(format="$0,0")
    p.xaxis.visible = False
    p.add_tools(
        HoverTool(
            tooltips=[
                ("Venture", "@venture"),
                ("Grant (USD)", "@label"),
            ]
        )
    )
    return p, "featured-capital"


def chart_milestone_timeline():
    """2026 milestone ladder from REIN academic-city proposal."""
    milestones = [
        "Applications open",
        "CEEA Summit",
        "Bootcamps",
        "National finals",
        "Regional final",
        "Global final",
    ]
    months = [2.5, 4.7, 5.5, 7.5, 8.1, 9.7]
    detail = [
        "Now – 15 May · target 15 applicants per hub",
        "20–23 May · CEEA 2026 Accra",
        "Colombia 27 May; CA week 1 Jun; Perú week 2 Jun",
        "3rd week August · per hub",
        "1–4 September",
        "23 October · Singapore",
    ]
    source = ColumnDataSource(dict(m=milestones, t=months, detail=detail))
    p = figure(
        y_range=list(reversed(milestones)),
        height=340,
        width=560,
        toolbar_location="above",
        tools="pan,wheel_zoom,box_zoom,reset,save",
        title="2026 program milestones (calendar index)",
    )
    _theme(p)
    p.hbar(
        y="m",
        right="t",
        left=2.0,
        height=0.5,
        source=source,
        fill_color=REIN_GREEN,
        line_color=None,
        hover_fill_color=REIN_ORANGE,
    )
    p.xaxis.axis_label = "2026 (month index)"
    p.add_tools(HoverTool(tooltips=[("Milestone", "@m"), ("Detail", "@detail")]))
    return p, "milestones-2026"


def write_bundle(plot, slug: str) -> None:
    CHARTS.mkdir(parents=True, exist_ok=True)
    script, div = components(plot)
    html = file_html(plot, INLINE, title=slug)
    (CHARTS / f"{slug}.html").write_text(html, encoding="utf-8")
    (CHARTS / f"{slug}-components.json").write_text(
        json.dumps({"script": script, "div": div}), encoding="utf-8"
    )
    png_path = CHARTS / f"{slug}-fallback.png"
    try:
        export_png(plot, filename=png_path, width=560, height=340)
    except Exception as exc:  # selenium/chrome optional
        print(f"warn: export_png failed for {slug}: {exc}")


def main() -> None:
    for factory in (chart_hub_applicant_targets, chart_featured_capital, chart_milestone_timeline):
        plot, slug = factory()
        write_bundle(plot, slug)
        print("wrote", slug)


if __name__ == "__main__":
    main()