#!/usr/bin/env python3
"""Fill templates/deck-review/onepager.html from a v2 scorecard CSV; export PDF + PNG.

Usage:
  python3 scripts/deck-review/render_onepager.py --csv path/to/scorecard.csv --out-dir ./out

Requires Playwright + Chromium (installed on demand if missing).
"""
from __future__ import annotations

import argparse
import csv
import html
import re
import subprocess
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_TEMPLATE = REPO_ROOT / "templates/deck-review/onepager.html"

GATE_LABELS = {
    "stage_lte_series_a": "Stage ≤ Series A",
    "latam_hq_or_ops": "LatAm HQ / ops",
    "cleantech_cth_sector": "Cleantech / CTH",
    "cash_flow_positive": "Cash-flow positive",
    "arr_growth_gte_2x": "ARR growth ≥ 2x",
}

CRITERIA = ("Team", "Impact", "Investors", "Market", "Finance")


def ensure_playwright() -> None:
    try:
        from playwright.sync_api import sync_playwright  # noqa: F401
        return
    except ImportError:
        pass
    subprocess.check_call([sys.executable, "-m", "pip", "install", "playwright", "-q"])
    subprocess.check_call([sys.executable, "-m", "playwright", "install", "chromium"])
    from playwright.sync_api import sync_playwright  # noqa: F401


def load_csv(path: Path) -> dict[str, dict[str, str]]:
    rows: dict[str, dict[str, str]] = {}
    with path.open(newline="", encoding="utf-8") as f:
        for row in csv.DictReader(f):
            rtype = (row.get("row_type") or "").strip()
            key = (row.get("field_key") or "").strip()
            if not rtype or not key:
                continue
            rows.setdefault(rtype, {})[key] = row
    return rows


def gate_status_class(status: str) -> str:
    s = status.strip().lower()
    if s == "pass":
        return "gate-pass"
    return "gate-fail"


def verdict_chip_class(verdict: str) -> str:
    v = verdict.strip().lower()
    if v == "strong fit":
        return "chip-strong"
    if v == "no":
        return "chip-no"
    return "chip-maybe"


def bench_delta(total: float) -> str:
    d = round(total - 85.0, 1)
    if d > 0:
        return f"{abs(d):.1f} above benchmark"
    if d < 0:
        return f"{abs(d):.1f} below benchmark"
    return "at benchmark"


def parse_float(s: str, default: float = 0.0) -> float:
    try:
        return float(s.strip())
    except (ValueError, AttributeError):
        return default


def build_gates_html(by_gate: dict[str, dict[str, str]]) -> str:
    cells = []
    for key, label in GATE_LABELS.items():
        row = by_gate.get(key, {})
        status = (row.get("score_or_status") or "Not found").strip()
        ev = html.escape((row.get("evidence_line") or "not found").strip())
        cls = gate_status_class(status)
        nf_cls = "gate-nf" if status.lower() == "not found" else cls
        cells.append(
            f'<div class="gate"><div class="gate-name">{html.escape(label)}</div>'
            f'<div class="gate-ev">{ev}</div>'
            f'<div class="gate-mark {nf_cls}">{html.escape(status)}</div></div>'
        )
    return '<div class="gates">' + "".join(cells) + "</div>"


def build_criteria_rows(by_crit: dict[str, dict[str, str]], total: float) -> str:
    lines = []
    avg = 0.0
    count = 0
    for name in CRITERIA:
        row = by_crit.get(name, {})
        score = (row.get("score_or_status") or "").strip()
        pts = (row.get("points") or "").strip()
        if score:
            count += 1
            avg += parse_float(score)
        lines.append(
            f"<tr><td>{html.escape(name)}</td><td>{html.escape(score)}</td>"
            f"<td>20</td><td>{html.escape(pts)}</td></tr>"
        )
    avg_disp = f"{avg / count:.1f}" if count else "—"
    lines.append(
        f"<tr class='total'><td><strong>Total</strong></td><td>{avg_disp}</td>"
        f"<td><strong>100</strong></td><td><strong>{total:.1f}</strong></td></tr>"
    )
    return "\n".join(lines)


def ul_items(meta: dict[str, dict[str, str]], prefix: str) -> str:
    items = []
    for i in (1, 2, 3):
        line = (meta.get(f"{prefix}_{i}", {}).get("evidence_line") or "").strip()
        if not line:
            line = (meta.get(f"{prefix}_{i}", {}).get("score_or_status") or "").strip()
        if line:
            items.append(f"<li>{html.escape(line)}</li>")
    if not items:
        items = ["<li>not found</li>"]
    return "".join(items)


def meta_val(meta: dict[str, dict[str, str]], key: str, default: str = "") -> str:
    row = meta.get(key, {})
    return (row.get("evidence_line") or row.get("score_or_status") or default).strip()


def slugify(name: str) -> str:
    s = re.sub(r"[^a-zA-Z0-9]+", "-", name.strip().lower()).strip("-")
    return s or "company"


def render_html(template: Path, data: dict[str, dict[str, str]], out_html: Path) -> None:
    meta = data.get("meta", {})
    crit = data.get("criterion", {})
    gates = data.get("gate", {})

    company = meta_val(meta, "company_name", "Example Startup Co.")
    deck = meta_val(meta, "deck_ref", "deck-not-specified.pdf")
    score_date = meta_val(meta, "score_date", "YYYY-MM-DD · America/Bogota")
    verdict = meta_val(meta, "verdict", "Maybe")
    total = parse_float(meta_val(meta, "total_100", "0"))

    sell = meta_val(meta, "cth_sell", "Investor-readiness and data-room work; Series A / IR narrative.")
    scorer = meta_val(meta, "scorer_bc_id", "—")
    checker = meta_val(meta, "checker_bc_id", "—")

    fill_pct = min(max(total, 0.0), 100.0)
    bench_class = "bench-fill-strong" if verdict.lower() == "strong fit" else "bench-fill-other"

    tpl = template.read_text(encoding="utf-8")
    replacements = {
        "{{COMPANY_NAME}}": html.escape(company),
        "{{DECK_REF}}": html.escape(deck),
        "{{SCORE_DATE}}": html.escape(score_date),
        "{{VERDICT}}": html.escape(verdict),
        "{{VERDICT_CHIP_CLASS}}": verdict_chip_class(verdict),
        "{{TOTAL}}": f"{total:.1f}".rstrip("0").rstrip(".") if total == int(total) else f"{total:.1f}",
        "{{BENCH_FILL_PCT}}": f"{fill_pct:.1f}",
        "{{BENCH_FILL_CLASS}}": bench_class,
        "{{BENCH_DELTA}}": bench_delta(total),
        "{{GATES_HTML}}": build_gates_html(gates),
        "{{CRITERIA_ROWS}}": build_criteria_rows(crit, total),
        "{{STRENGTHS_LIST}}": ul_items(meta, "strength"),
        "{{GAPS_LIST}}": ul_items(meta, "gap"),
        "{{CTH_SELL}}": html.escape(sell),
        "{{SCORER_ID}}": html.escape(scorer),
        "{{CHECKER_ID}}": html.escape(checker),
    }
    for k, v in replacements.items():
        tpl = tpl.replace(k, v)
    out_html.write_text(tpl, encoding="utf-8")


def export_pdf_png(html_path: Path, pdf_path: Path, png_path: Path) -> None:
    ensure_playwright()
    from playwright.sync_api import sync_playwright

    uri = html_path.resolve().as_uri()
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--no-sandbox", "--disable-gpu"])
        page = browser.new_page(viewport={"width": 794, "height": 1123})
        page.goto(uri, wait_until="networkidle")
        page.emulate_media(media="print")
        page.pdf(path=str(pdf_path), format="A4", print_background=True, margin={"top": "14mm", "bottom": "14mm", "left": "14mm", "right": "14mm"})
        page.screenshot(path=str(png_path), full_page=True)
        browser.close()


def main() -> None:
    parser = argparse.ArgumentParser(description="Render Next-Teclogi one-pager from v2 scorecard CSV")
    parser.add_argument("--csv", type=Path, required=True, help="Filled scorecard.csv (v2 schema)")
    parser.add_argument("--template", type=Path, default=DEFAULT_TEMPLATE)
    parser.add_argument("--out-dir", type=Path, required=True)
    args = parser.parse_args()

    if not args.csv.is_file():
        raise SystemExit(f"Missing CSV: {args.csv}")
    if not args.template.is_file():
        raise SystemExit(f"Missing template: {args.template}")

    data = load_csv(args.csv)
    company = meta_val(data.get("meta", {}), "company_name", "example-startup")
    slug = slugify(company)

    args.out_dir.mkdir(parents=True, exist_ok=True)
    out_html = args.out_dir / f"scorecard-{slug}-v2.html"
    out_pdf = args.out_dir / f"scorecard-{slug}-v2.pdf"
    out_png = args.out_dir / f"scorecard-{slug}-v2.png"

    render_html(args.template, data, out_html)
    export_pdf_png(out_html, out_pdf, out_png)
    print(f"Wrote {out_html}\nWrote {out_pdf}\nWrote {out_png}")


if __name__ == "__main__":
    main()