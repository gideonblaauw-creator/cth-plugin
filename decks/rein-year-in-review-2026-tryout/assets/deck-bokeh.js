(function () {
  "use strict";

  var isStatic =
    /decktape=1|print-pdf/.test(location.search) ||
    document.body.classList.contains("print-pdf");

  var chartSlugs = [
    { slide: 2, slug: "hub-targets", host: "chart-hub" },
    { slide: 3, slug: "featured-capital", host: "chart-capital" },
    { slide: 4, slug: "milestones-2026", host: "chart-milestones" },
  ];

  var embedded = {};
  var lang = "es";

  var I18N = {
    es: {
      "cover.eyebrow": "REIN Hubs",
      "cover.title": "Balance 2026",
      "cover.sub":
        "Resiliencia, emprendimiento, innovación y naturaleza — red de hubs climáticos en Latinoamérica y nodos propuestos en África occidental.",
      "cover.pill1": "5 hubs activos en Latinoamérica",
      "cover.pill2": "200+ emprendedores respaldados",
      "cover.pill3": "Ruta ClimateLaunchpad global",
      "stat.title": "Indicadores de impacto de la red",
      "stat.n1": "200+",
      "stat.l1": "Emprendedores respaldados",
      "stat.n2": "5",
      "stat.l2": "Hubs activos",
      "stat.n3": "20+",
      "stat.l3": "Socios institucionales",
      "stat.n4": "4",
      "stat.l4": "Etapas del programa",
      "stat.n5": "2+",
      "stat.l5": "Universidades aliadas",
      "hub.title": "Meta de convocatoria por hub",
      "hub.note":
        "Cifra de postulantes por hub (objetivo). Conteo de portafolio por hub: ",
      "cap.title": "Capital destacado en ventures aliadas",
      "cap.note":
        "Solo se grafican montos con fuente verificada en el repositorio.",
      "mile.title": "Hitos del calendario 2026",
      "mile.note": "Programa REIN y ruta ClimateLaunchpad.",
      "cards.title": "Historias destacadas del ecosistema",
      "map.title": "Huella hub por país",
      "table.title": "Programa en cifras",
      "close.title": "Seguimos construyendo la red",
      "close.body":
        "REIN Hubs conecta ejecución local con capital y mentoría para ventures climáticas listas para comercio.",
      "foot": "REIN Hubs · PVBLIC × CleantechHUB",
    },
    en: {
      "cover.eyebrow": "REIN Hubs",
      "cover.title": "2026 year in review",
      "cover.sub":
        "Resilience, entrepreneurship, innovation, and nature — a climate hub network across Latin America with a proposed West African node.",
      "cover.pill1": "5 active hubs in Latin America",
      "cover.pill2": "200+ entrepreneurs supported",
      "cover.pill3": "ClimateLaunchpad global pathway",
      "stat.title": "Network impact indicators",
      "stat.n1": "200+",
      "stat.l1": "Entrepreneurs supported",
      "stat.n2": "5",
      "stat.l2": "Active hubs",
      "stat.n3": "20+",
      "stat.l3": "Institutional partners",
      "stat.n4": "4",
      "stat.l4": "Program stages",
      "stat.n5": "2+",
      "stat.l5": "Partner universities",
      "hub.title": "Convocatoria target per hub",
      "hub.note":
        "Applicant target per hub (sourced). Portfolio count per hub: ",
      "cap.title": "Featured venture grants",
      "cap.note": "Only amounts verified in the repository are plotted.",
      "mile.title": "2026 milestone calendar",
      "mile.note": "REIN program and ClimateLaunchpad pathway.",
      "cards.title": "Ecosystem spotlight stories",
      "map.title": "Hub footprint by country",
      "table.title": "Program metrics",
      "close.title": "Building the network forward",
      "close.body":
        "REIN Hubs links local execution with capital and mentorship for trade-ready climate ventures.",
      "foot": "REIN Hubs · PVBLIC × CleantechHUB",
    },
  };

  function applyLang(code) {
    lang = code;
    document.documentElement.lang = code;
    document.querySelectorAll(".rein-lang").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.lang === code);
    });
    var dict = I18N[code];
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
  }

  function injectScriptFromString(html) {
    var tpl = document.createElement("template");
    tpl.innerHTML = html.trim();
    var script = tpl.content.querySelector("script");
    if (!script) return;
    var s = document.createElement("script");
    s.textContent = script.textContent;
    document.body.appendChild(s);
  }

  function loadChart(slug, hostId) {
    if (embedded[slug] || isStatic) return Promise.resolve();
    return fetch("assets/charts/" + slug + "-components.json")
      .then(function (r) {
        return r.json();
      })
      .then(function (payload) {
        var host = document.getElementById(hostId);
        if (!host) return;
        host.innerHTML = payload.div;
        injectScriptFromString(payload.script);
        embedded[slug] = true;
      })
      .catch(function (err) {
        console.warn("chart load", slug, err);
      });
  }

  function resizeBokeh() {
    if (!window.Bokeh) return;
    var docs = Bokeh.index || {};
    Object.keys(docs).forEach(function (k) {
      var doc = docs[k];
      if (doc && doc.trigger) doc.trigger("resize");
    });
    window.dispatchEvent(new Event("resize"));
  }

  function animateChartHost(hostId) {
    var host = document.getElementById(hostId);
    if (!host || isStatic) return;
    host.style.opacity = "0";
    host.style.transform = "translateY(12px)";
    host.style.transition = "opacity 600ms ease, transform 600ms ease";
    requestAnimationFrame(function () {
      host.style.opacity = "1";
      host.style.transform = "translateY(0)";
    });
  }

  function onSlideChanged() {
    var idx = Reveal.getIndices().h;
    chartSlugs.forEach(function (item) {
      if (item.slide === idx) {
        loadChart(item.slug, item.host).then(function () {
          setTimeout(resizeBokeh, 80);
          animateChartHost(item.host);
        });
      }
    });
  }

  function boot() {
    if (isStatic) document.body.classList.add("deck-static");
    document.querySelectorAll(".rein-lang").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyLang(btn.dataset.lang);
      });
    });
    var qLang = /[?&]lang=(es|en)/.exec(location.search);
    applyLang(qLang ? qLang[1] : "es");
    if (typeof Reveal !== "undefined") {
      Reveal.on("ready", onSlideChanged);
      Reveal.on("slidechanged", onSlideChanged);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();