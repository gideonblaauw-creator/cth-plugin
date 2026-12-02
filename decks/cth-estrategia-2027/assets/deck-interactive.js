/* 2027 Strategy Brief — Chart.js interactions (Reveal). Sourced constants only. */
(function () {
  "use strict";
  var B = "#0C498A",
    D = "#002855",
    C = "#B2EEFA",
    G = "#9DC384",
    F = "#669348",
    S = "#69B5FA";
  var isStatic =
    /print-pdf|decktape=1/.test(location.search) ||
    document.body.classList.contains("deck-static") ||
    document.body.classList.contains("print-pdf");

  var PILLARS = ["Programs", "Growth", "Datalab", "Nexus"];
  var BASE = { Programs: 100, Growth: 200, Datalab: 40, Nexus: 0 };
  var UPSIDE = { Programs: 500, Growth: 0, Datalab: 0, Nexus: 0 };
  var TARGET_LINE = 500;
  var BASE_TOTAL = 340;
  var BASELINE_PILOTS = 10;
  var BASELINE_PROGRAMS = 100;

  function $(s, r) {
    return (r || document).querySelector(s);
  }

  function moneyK(v) {
    return v >= 1000 ? (v / 1000).toFixed(v % 1000 ? 1 : 0) + "M" : v + "K";
  }

  function initRaiseChart() {
    var el = $("#chart-raise");
    if (!el || typeof Chart === "undefined") return;
    new Chart(el, {
      type: "bar",
      data: {
        labels: ["2026 raise", "2027 raise target"],
        datasets: [
          {
            label: "USD",
            data: [6, 20],
            backgroundColor: [S, F],
            borderColor: B,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          title: {
            display: true,
            text: "~3× from 6M to 20M",
            font: { size: 22, weight: "700" },
            color: B,
          },
        },
        scales: {
          y: {
            beginAtZero: true,
            title: { display: true, text: "USD M", font: { size: 18 } },
            ticks: { font: { size: 18 } },
          },
          x: { ticks: { font: { size: 20, weight: "600" } } },
        },
      },
    });
  }

  function initRevenueBars() {
    var el = $("#chart-revenue-bars");
    if (!el || typeof Chart === "undefined") return;
    new Chart(el, {
      type: "bar",
      data: {
        labels: PILLARS,
        datasets: [
          {
            label: "Baseline (USD)",
            data: [BASE.Programs, BASE.Growth, BASE.Datalab, BASE.Nexus],
            backgroundColor: B,
          },
          {
            label: "Upside (USD)",
            data: [UPSIDE.Programs, UPSIDE.Growth, 0, 0],
            backgroundColor: C,
            borderColor: B,
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { font: { size: 18 } } },
          annotation: undefined,
        },
        scales: {
          x: { stacked: false, ticks: { font: { size: 18 } } },
          y: {
            beginAtZero: true,
            title: { display: true, text: "USD K" },
            ticks: { font: { size: 16 } },
          },
        },
      },
      plugins: [
        {
          id: "targetLine",
          afterDraw: function (chart) {
            var yScale = chart.scales.y;
            var y = yScale.getPixelForValue(TARGET_LINE);
            var ctx = chart.ctx;
            ctx.save();
            ctx.strokeStyle = F;
            ctx.lineWidth = 3;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(chart.chartArea.left, y);
            ctx.lineTo(chart.chartArea.right, y);
            ctx.stroke();
            ctx.fillStyle = F;
            ctx.font = "700 16px Open Sans";
            ctx.fillText("Target (with upside) ~500K", chart.chartArea.left + 12, y - 8);
            ctx.restore();
          },
        },
      ],
    });
    var note = $("#revenue-bars-note");
    if (note)
      note.textContent =
        "Baseline USD " +
        BASE_TOTAL +
        "K (Growth 200K + Datalab 40K + Programs 100K + Nexus 0). Target (with upside) ~500K needs Datalab upgrades or GIZ GreenTech. Full Programs upside → ~740K.";
  }

  var radarChart;
  function initRadar() {
    var el = $("#chart-radar");
    if (!el || typeof Chart === "undefined") return;
    var mode = "revenue";

    function dataFor(mode) {
      if (mode === "equal") {
        return {
          labels: PILLARS,
          datasets: [
            {
              label: "Equal weight (structure, not a score)",
              data: [100, 100, 100, 100],
              backgroundColor: "rgba(157,195,132,0.35)",
              borderColor: F,
              borderWidth: 2,
            },
          ],
        };
      }
      return {
        labels: PILLARS,
        datasets: [
          {
            label: "Baseline 2027 (USD K)",
            data: [BASE.Programs, BASE.Growth, BASE.Datalab, BASE.Nexus],
            backgroundColor: "rgba(12,73,138,0.25)",
            borderColor: B,
          },
          {
            label: "Upside / note",
            data: [UPSIDE.Programs, BASE.Growth, BASE.Datalab, 0],
            backgroundColor: "rgba(178,238,250,0.35)",
            borderColor: S,
            borderDash: [6, 4],
          },
        ],
      };
    }

    radarChart = new Chart(el, {
      type: "radar",
      data: dataFor("revenue"),
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { font: { size: 17 } } },
          subtitle: {
            display: true,
            text: "Nexus: 0 — not a revenue line",
            font: { size: 16 },
            color: F,
          },
        },
        scales: {
          r: {
            beginAtZero: true,
            ticks: { font: { size: 14 } },
            pointLabels: { font: { size: 18, weight: "600" } },
          },
        },
      },
    });

    var toggles = document.querySelectorAll("[data-radar-mode]");
    toggles.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (isStatic) return;
        mode = btn.dataset.radarMode;
        toggles.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        radarChart.data = dataFor(mode);
        radarChart.update();
      });
    });
  }

  function initScenarioSlider() {
    var prog = $("#slider-programs");
    var sand = $("#slider-sandbox");
    var out = $("#scenario-total");
    if (!prog || !sand || !out) return;

    function isBaseline(pVal, pilots) {
      return pVal === BASELINE_PROGRAMS && pilots === BASELINE_PILOTS;
    }

    function render() {
      var pVal = Number(prog.value);
      var pilots = Number(sand.value);
      var datalab = pilots * 4;
      var growth = 200;
      var nexus = 0;
      var total = pVal + growth + datalab + nexus;
      var progLabel = $("#slider-programs-val");
      var sandLabel = $("#slider-sandbox-val");
      if (progLabel)
        progLabel.textContent =
          moneyK(pVal) + (pVal >= 500 ? " (GIZ upside, unconfirmed)" : " base");
      if (sandLabel) sandLabel.textContent = pilots + " × USD 4K";
      if (isBaseline(pVal, pilots)) {
        out.innerHTML =
          '<strong class="fp-ix-baseline">Baseline USD 340K</strong><small>Growth USD 200K · Programs USD 100K · Datalab 10 × USD 4K · Nexus 0</small>';
      } else {
        out.innerHTML =
          "Live total: <strong>USD " +
          moneyK(total) +
          "</strong> vs target (with upside) ~500K" +
          (pVal >= 500 && pilots === 10
            ? '<small>Full Programs upside → total ~740K</small>'
            : pVal >= 500
              ? '<small>Full Programs upside at max pilots → check total</small>'
              : '<small>Growth fixed USD 200K; Nexus 0</small>');
      }
    }
    if (isStatic) {
      prog.value = String(BASELINE_PROGRAMS);
      sand.value = String(BASELINE_PILOTS);
    }
    prog.addEventListener("input", render);
    sand.addEventListener("input", render);
    render();
  }

  function initYearToggle() {
    var wrap = $("#year-toggle");
    if (!wrap) return;
    var y2026 = $("#view-2026");
    var y2027 = $("#view-2027");
    var yDetail = $("#context-2026-detail");
    var btns = wrap.querySelectorAll(".fp-ix-toggle button[data-year]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (isStatic) return;
        var yr = btn.dataset.year;
        btns.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        if (y2026) y2026.classList.toggle("fp-year-hidden", yr !== "2026");
        if (y2027) y2027.classList.toggle("fp-year-hidden", yr !== "2027");
        if (yDetail) yDetail.classList.toggle("fp-year-hidden", yr !== "2026");
      });
    });
  }

  function onReady() {
    initRaiseChart();
    initRevenueBars();
    initRadar();
    initScenarioSlider();
    initYearToggle();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onReady);
  } else {
    onReady();
  }

  document.addEventListener("slidechanged", function () {
    if (radarChart) radarChart.resize();
  });
})();