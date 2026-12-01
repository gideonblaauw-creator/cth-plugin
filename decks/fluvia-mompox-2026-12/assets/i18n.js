/* Fluvia × Mompox — ES (default) / EN toggle */
(function () {
  const STR = {
    es: {
      "meta.title": "Fluvia × CleantechHUB — Mompox como banco de pruebas para medir el río",
      "footer.main": "CleantechHUB Datalab · dic 2026",
      "cover.eyebrow": "Fluvia × CleantechHUB",
      "cover.title": "Mompox como banco de pruebas para medir el río",
      "cover.sub":
        "Living Lab inundación · gemelo 3D del Brazo de Mompox · piloto con sensores Fluvia en puntos acordados del territorio.",
      "cover.meta": "1 dic 2026",
      "cover.credit": "Brazo de Mompox · Wikimedia / O--o · CC BY 3.0",
      "s2.eyebrow": "El territorio",
      "s2.t1": "Santa Cruz de Mompox — Patrimonio UNESCO (1995) en el Brazo de Mompox — enfrenta riesgo de inundación.",
      "s2.t2":
        "Mompox Inteligente (Caracol, jun 2026): avance >83 %; 3.021 de 4.356 hogares conectados; Centro de Monitoreo Inteligente con 4 sensores ambientales.",
      "s2.t3": "Fluvia cierra ese hueco con mediciones de agua en el gemelo de inundación.",
      "s2.source":
        'Fuente Mompox Inteligente: <a href="https://caracol.com.co/2026/06/11/ministra-tic-conoce-avances-tecnologicos-que-consolidan-a-mompox-como-ciudad-inteligente/">Caracol Radio, 11 jun 2026</a>. UNESCO: <a href="https://whc.unesco.org/en/list/742/">centro histórico Mompox</a>.',
      "s3.eyebrow": "Living Lab",
      "s3.title": "El gemelo de Mompox ya está público en Datalab",
      "s3.b1": "Edificios del centro histórico, límite municipal y área UNESCO ilustrativa.",
      "s3.b2": "Capas de río, inundación, relieve y vista 3D integradas.",
      "s3.b3": "Simulación de inundación con escenarios de nivel — hoy con datos ilustrativos.",
      "s3.b4": "Tablero listo para conectar series medidas en campo.",
      "s3.source":
        'Fuente: <a href="https://datalab.cleantechhub.net/pilot/mompox/">datalab.cleantechhub.net/pilot/mompox/</a>',
      "s3.credit": "Captura Living Lab · Datalab · 1 dic 2026",
      "s4.eyebrow": "Recorrido",
      "s4.title": "Orbite el gemelo con inundación +2 m",
      "s4.cap":
        "Grabación en vivo (mudo, ~18 s) · gemelo 3D con escenario +2 m · órbita de cámara",
      "s5.eyebrow": "Sandbox agua",
      "s5.title": "Fluvia alimenta el gemelo con niveles medidos",
      "s5.s1h": "Medir",
      "s5.s1b": "Sensores Fluvia en puntos acordados del Brazo de Mompox y afluentes locales.",
      "s5.s2h": "Integrar",
      "s5.s2b": "Las series entran al Living Lab y actualizan la simulación de inundación.",
      "s5.s3h": "Operar",
      "s5.s3b": "Umbrales, mapas de calles anegadas y avisos para operadores municipales.",
      "s5.s4h": "Evidencia",
      "s5.s4b": "Informes para la Gobernación de Bolívar y apoyo a decisiones con UNGRD cuando aplique.",
      "s5.source": "Ilustración de capa de inundación: CTH Datalab pilot Mompox (captura local).",
      "s6.eyebrow": "Valor",
      "s6.title": "Por qué Fluvia gana con Mompox",
      "s6.f1": "Ciudad UNESCO con gemelo público verificable.",
      "s6.f2": "Encaje con Mompox Inteligente y Gobernación de Bolívar.",
      "s6.f3": "Mediciones de río donde el monitoreo actual no llega.",
      "s6.f4": "Alertas de inundación útiles para gestión diaria.",
      "s6.credit": "Santa Bárbara · Wikimedia / O--o · CC BY 3.0",
      "s7.eyebrow": "Modelo",
      "s7.title": "Tres capas y roles claros",
      "s7.centre": "Comunidad abierta · Usuario final · Innovación",
      "s7.c1t": "Comunidad abierta",
      "s7.c1b": "Gemelo público, capas educativas y transparencia del riesgo de inundación en el centro histórico.",
      "s7.c2t": "Usuario final",
      "s7.c2b": "Gobernación de Bolívar / distrito de Mompox: acceso operativo, puntos de medición y uso de alertas.",
      "s7.c3t": "Innovación",
      "s7.c3b":
        "<strong>Fluvia</strong> — proveedor de sensores y analítica de agua. <strong>Fundación CleantechHUB</strong> — custodio neutral: Fluvia conserva datos crudos; resultados anonimizados solo con OK de todas las partes.",
      "s8.eyebrow": "Propuesta",
      "s8.title": "Piloto de sensores en el Brazo de Mompox",
      "s8.price": "Por confirmar con Fluvia",
      "s8.sub": "Número de sensores · duración · puntos · precio",
      "s8.c1": "Selección conjunta de puntos con la Gobernación y operadores locales.",
      "s8.c2": "Integración de series al Living Lab Mompox en Datalab.",
      "s8.c3": "Tablero de inundación alimentado por niveles medidos.",
      "s8.c4": "Gemelo en vivo durante el piloto; informe mensual e instalación.",
      "s8.c5": "Decisión de escala tras el piloto: decisión conjunta de Fluvia, el usuario final y CTH.",
      "s9.eyebrow": "Calendario",
      "s9.title": "Cuatro fases del piloto",
      "s9.d1": "Fase 1",
      "s9.l1": "Instalación",
      "s9.x1": "Sensores Fluvia, conectividad y georreferencia en puntos acordados.",
      "s9.d2": "Fase 2",
      "s9.l2": "Línea base",
      "s9.x2": "Serie inicial y calibración contra escenarios del gemelo.",
      "s9.d3": "Fase 3",
      "s9.l3": "Alertas e informe",
      "s9.x3": "Umbrales operativos e informe mensual para el usuario final.",
      "s9.d4": "Cierre",
      "s9.l4": "Escala",
      "s9.x4": "Decisión conjunta de ampliar puntos o pasar a contrato de operación.",
      "s10.tagline": "Inspira. Actúa. Transforma.",
      "s10.link": '<a href="https://datalab.cleantechhub.net/pilot/mompox/" style="color:#B2EEFA">Abrir Living Lab Mompox</a>',
      "s10.credit": "Brazo de Mompox · Wikimedia / O--o · CC BY 3.0",
      "pdf.dl": "Descargar PDF",
    },
    en: {
      "meta.title": "Fluvia × CleantechHUB — Mompox as a testbed to measure the river",
      "footer.main": "CleantechHUB Datalab · Dec 2026",
      "cover.eyebrow": "Fluvia × CleantechHUB",
      "cover.title": "Mompox as a testbed to measure the river",
      "cover.sub":
        "Flood Living Lab · Mompox Branch 3D twin · Fluvia sensor pilot at agreed points on the territory.",
      "cover.meta": "1 Dec 2026",
      "cover.credit": "Mompox Branch · Wikimedia / O--o · CC BY 3.0",
      "s2.eyebrow": "The territory",
      "s2.t1": "Santa Cruz de Mompox — UNESCO World Heritage (1995) on the Mompox Branch — faces flood risk.",
      "s2.t2":
        "Smart Mompox (Caracol, Jun 2026): overall progress >83%; 3,021 of 4,356 target homes connected; Smart Monitoring Centre with 4 environmental sensors.",
      "s2.t3": "Fluvia closes that gap with water measurements in the flood twin.",
      "s2.source":
        'Source Smart Mompox: <a href="https://caracol.com.co/2026/06/11/ministra-tic-conoce-avances-tecnologicos-que-consolidan-a-mompox-como-ciudad-inteligente/">Caracol Radio, 11 Jun 2026</a>. UNESCO: <a href="https://whc.unesco.org/en/list/742/">historic centre of Mompox</a>.',
      "s3.eyebrow": "Living Lab",
      "s3.title": "The Mompox twin is already public on Datalab",
      "s3.b1": "Historic centre buildings, municipal boundary and illustrative UNESCO area.",
      "s3.b2": "Integrated river, flood, relief and 3D view layers.",
      "s3.b3": "Flood simulation with level scenarios — illustrative data today.",
      "s3.b4": "Dashboard ready to connect field-measured series.",
      "s3.source":
        'Source: <a href="https://datalab.cleantechhub.net/pilot/mompox/">datalab.cleantechhub.net/pilot/mompox/</a>',
      "s3.credit": "Living Lab capture · Datalab · 1 Dec 2026",
      "s4.eyebrow": "Walkthrough",
      "s4.title": "Orbit the twin with +2 m flood",
      "s4.cap": "Live recording (muted, ~18 s) · 3D twin, +2 m scenario · camera orbit",
      "s5.eyebrow": "Water sandbox",
      "s5.title": "Fluvia feeds the twin with measured levels",
      "s5.s1h": "Measure",
      "s5.s1b": "Fluvia sensors at agreed points on the Mompox Branch and local tributaries.",
      "s5.s2h": "Integrate",
      "s5.s2b": "Series enter the Living Lab and update the flood simulation.",
      "s5.s3h": "Operate",
      "s5.s3b": "Thresholds, inundated-street maps and alerts for municipal operators.",
      "s5.s4h": "Evidence",
      "s5.s4b": "Reports for the Government of Bolívar and UNGRD support when applicable.",
      "s5.source": "Flood layer illustration: CTH Datalab Mompox pilot (local capture).",
      "s6.eyebrow": "Value",
      "s6.title": "Why Fluvia wins with Mompox",
      "s6.f1": "UNESCO city with a verifiable public twin.",
      "s6.f2": "Fit with Smart Mompox and the Government of Bolívar.",
      "s6.f3": "River data where current monitoring does not reach.",
      "s6.f4": "Flood alerts useful for daily operations.",
      "s6.credit": "Santa Bárbara · Wikimedia / O--o · CC BY 3.0",
      "s7.eyebrow": "Model",
      "s7.title": "Three layers, clear roles",
      "s7.centre": "Open community · End user · Innovation",
      "s7.c1t": "Open community",
      "s7.c1b": "Public twin, educational layers and flood-risk transparency in the historic centre.",
      "s7.c2t": "End user",
      "s7.c2b": "Government of Bolívar / Mompox district: operational access, measurement points and alert use.",
      "s7.c3t": "Innovation",
      "s7.c3b":
        "<strong>Fluvia</strong> — sensor and water analytics provider. <strong>CleantechHUB Foundation</strong> — neutral custodian: Fluvia holds raw data; anonymised outputs only with all-party OK.",
      "s8.eyebrow": "Proposal",
      "s8.title": "Sensor pilot on the Mompox Branch",
      "s8.price": "To be confirmed with Fluvia",
      "s8.sub": "Sensor count · duration · points · price",
      "s8.c1": "Joint point selection with the Government and local operators.",
      "s8.c2": "Series integration into the Mompox Living Lab on Datalab.",
      "s8.c3": "Flood dashboard fed by measured levels.",
      "s8.c4": "Live twin during the pilot; monthly report and installation.",
      "s8.c5": "Scale decision after the pilot: joint decision by Fluvia, the end user and CTH.",
      "s9.eyebrow": "Timeline",
      "s9.title": "Four pilot phases",
      "s9.d1": "Phase 1",
      "s9.l1": "Installation",
      "s9.x1": "Fluvia sensors, connectivity and georeferencing at agreed points.",
      "s9.d2": "Phase 2",
      "s9.l2": "Baseline",
      "s9.x2": "Initial series and calibration against twin scenarios.",
      "s9.d3": "Phase 3",
      "s9.l3": "Alerts & report",
      "s9.x3": "Operational thresholds and monthly report for the end user.",
      "s9.d4": "Close",
      "s9.l4": "Scale",
      "s9.x4": "Joint decision to expand points or move to an operations contract.",
      "s10.tagline": "Inspire. Act. Transform.",
      "s10.link": '<a href="https://datalab.cleantechhub.net/pilot/mompox/" style="color:#B2EEFA">Open Mompox Living Lab</a>',
      "s10.credit": "Mompox Branch · Wikimedia / O--o · CC BY 3.0",
      "pdf.dl": "Download PDF",
    },
  };

  function parseLang() {
    const q = new URLSearchParams(window.location.search);
    const l = (q.get("lang") || "es").toLowerCase();
    return l === "en" ? "en" : "es";
  }

  function applyDeckLang(lang) {
    const table = STR[lang] || STR.es;
    document.documentElement.lang = lang;
    document.body.dataset.deckLang = lang;
    const title = document.querySelector("title");
    if (title && table["meta.title"]) title.textContent = table["meta.title"];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key || !(key in table)) return;
      const html = table[key];
      if (el.dataset.i18nHtml === "true" || /</.test(html)) el.innerHTML = html;
      else el.textContent = html;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      const spec = el.getAttribute("data-i18n-attr");
      if (!spec) return;
      const [key, attr] = spec.split(":");
      if (key in table) el.setAttribute(attr, table[key]);
    });
    const esBtn = document.querySelector('.lang-toggle [data-lang="es"]');
    const enBtn = document.querySelector('.lang-toggle [data-lang="en"]');
    if (esBtn) esBtn.setAttribute("aria-pressed", lang === "es" ? "true" : "false");
    if (enBtn) enBtn.setAttribute("aria-pressed", lang === "en" ? "true" : "false");
    const pdfBtn = document.querySelector(".pdf-dl-fixed");
    if (pdfBtn) {
      const file = lang === "en" ? "fluvia-mompox-2026-12-en.pdf" : "fluvia-mompox-2026-12.pdf";
      pdfBtn.href = file;
      pdfBtn.setAttribute("download", file);
      if (table["pdf.dl"]) pdfBtn.setAttribute("aria-label", table["pdf.dl"]);
    }
  }

  window.MompoxI18n = { applyDeckLang, parseLang, STR };

  function bindLangToggle() {
    const wrap = document.querySelector(".lang-toggle");
    if (!wrap || wrap.dataset.bound) return;
    wrap.dataset.bound = "1";
    wrap.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-lang]");
      if (!btn) return;
      applyDeckLang(btn.getAttribute("data-lang") === "en" ? "en" : "es");
    });
  }

  function boot() {
    applyDeckLang(parseLang());
    bindLangToggle();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();