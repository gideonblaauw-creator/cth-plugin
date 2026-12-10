(function () {
  "use strict";

  const LS_LANG = "cth-ac-transformacion-lang";
  const LS_MODE = "cth-ac-transformacion-mode";
  const LS_CHECK = "cth-ac-transformacion-checklist";

  const slides = Array.from(document.querySelectorAll(".slide"));
  let idx = 0;
  let kpiData = null;
  const staticMode = /(?:\?|&)(?:still|rm)(?:=|&|$)/.test(location.search);

  const params = new URLSearchParams(location.search);
  if (params.has("rm")) document.documentElement.dataset.rm = "1";
  if (params.has("still")) document.documentElement.dataset.still = "1";
  if (params.has("print")) document.body.classList.add("print-all");

  const ARCH = {
    l1: {
      es: {
        title: "L1 — Captura y sensores Air4U",
        flow: "Aire interior y entorno · sensores · purificación · tres fuentes de datos en el taller.",
        units: "µg/m³ PM2.5, CO₂, VOC (según configuración del piloto)",
        cadence: "Lectura continua o por ventana acordada en sandbox",
        roles: "Socio implementador Air4U despliega hardware; usuario final opera espacio",
        outputs: "Series temporales crudas y metadatos de sitio al pipeline L2",
        cite: "Manual de Taller — Fuentes de datos Air4U; Desk Brief — alcance piloto aire",
      },
      en: {
        title: "L1 — Air4U capture and sensors",
        flow: "Indoor and ambient air · sensors · purification · three data sources in the workshop.",
        units: "µg/m³ PM2.5, CO₂, VOC (per pilot configuration)",
        cadence: "Continuous read or agreed windows during sandbox",
        roles: "Air4U implementation partner deploys hardware; end user operates the space",
        outputs: "Raw time series and site metadata to the L2 pipeline",
        cite: "Workshop Handbook — Air4U data sources; Desk Brief — air pilot scope",
      },
    },
    l2: {
      es: {
        title: "L2 — Gobernanza, QA/QC y curaduría CTH Datalab",
        flow: "Ingesta · validación · catálogo · linaje · visualización bajo custodia CTH.",
        units: "Reglas de calidad, umbrales y etiquetas de versión",
        cadence: "Ciclos de curaduría alineados al sandbox 30–60 días",
        roles: "CTH data steward · custodia · intermediación hacia el usuario final",
        outputs: "Datasets curados, tableros y extractos auditables hacia L3",
        cite: "Manual de Taller — Datalab y ciclo de datos; Desk Brief — Fase 1",
      },
      en: {
        title: "L2 — Governance, QA/QC and CTH Datalab curation",
        flow: "Ingest · validation · catalog · lineage · visualization under CTH custody.",
        units: "Quality rules, thresholds, and version labels",
        cadence: "Curation cycles aligned to the 30–60 day sandbox",
        roles: "CTH data steward · custody · intermediation toward the end user",
        outputs: "Curated datasets, dashboards, and auditable extracts toward L3",
        cite: "Workshop Handbook — Datalab and data cycle; Desk Brief — Phase 1",
      },
    },
    l3: {
      es: {
        title: "L3 — Salidas auditables ESG / GRI / IFRS S1–S2 / CSRD",
        flow: "Materialidad dual · indicadores · narrativa para carta e informe.",
        units: "Métricas e intensidades acordadas con el usuario final (sin inventar cifras)",
        cadence: "Hitos de sandbox → borrador carta → cierre Fase 2",
        roles: "AC Transformación gobernanza; usuario final valida relevancia",
        outputs: "Extracto de Carta de Sostenibilidad, anexos y trazas de fuente",
        cite: "Manual de Taller §7.5 y §13; Desk Brief — Opción B Charter complete",
      },
      en: {
        title: "L3 — Auditable ESG / GRI / IFRS S1–S2 / CSRD outputs",
        flow: "Dual materiality · indicators · narrative for charter and report.",
        units: "Metrics and intensities agreed with the end user (no invented figures)",
        cadence: "Sandbox milestones → charter draft → Phase 2 close",
        roles: "AC Transformación governance; end user validates relevance",
        outputs: "Sustainability Charter excerpt, annexes, and source traces",
        cite: "Workshop Handbook §7.5 and §13; Desk Brief — Option B Charter complete",
      },
    },
  };

  const MAT_NODES = {
    q1: {
      es: { t: "Calidad del aire interior", d: "Gap: series PM2.5/CO₂ en sitio piloto. Métrica: concentración · unidad µg/m³ / ppm. Estándar: GRI 3, IFRS S2 (riesgo climático indirecto).", c: "Manual §7.5 — temas operativos aire" },
      en: { t: "Indoor air quality", d: "Gap: PM2.5/CO₂ site series in pilot. Metric: concentration · µg/m³ / ppm. Standard: GRI 3, IFRS S2 (indirect climate risk).", c: "Handbook §7.5 — operational air topics" },
    },
    q2: {
      es: { t: "Salud y seguridad ocupacional", d: "Gap: exposición en espacios de trabajo. Métrica: horas sobre umbral acordado. Estándar: GRI 403.", c: "Manual §7.5 — impacto inside-out" },
      en: { t: "Occupational health and safety", d: "Gap: exposure in workspaces. Metric: hours above agreed threshold. Standard: GRI 403.", c: "Handbook §7.5 — inside-out impact" },
    },
    q3: {
      es: { t: "Eficiencia energética HVAC", d: "Gap: consumo vs. calidad de aire. Métrica: kWh/m² (si el patrocinador aporta dato). Estándar: GRI 302, CSRD ESRS E1.", c: "Manual §7.5 — materialidad financiera" },
      en: { t: "HVAC energy efficiency", d: "Gap: consumption vs. air quality. Metric: kWh/m² (if sponsor supplies data). Standard: GRI 302, CSRD ESRS E1.", c: "Handbook §7.5 — financial materiality" },
    },
    q4: {
      es: { t: "Cumplimiento y gestión de riesgo", d: "Gap: evidencia para comité. Métrica: checklist de controles. Estándar: IFRS S1 gobernanza.", c: "Desk Brief — decisión de cúpula" },
      en: { t: "Compliance and risk management", d: "Gap: evidence for leadership committee. Metric: control checklist. Standard: IFRS S1 governance.", c: "Desk Brief — executive decision" },
    },
  };

  const MAT_STEPS = {
    1: {
      es: { t: "Mapear cadena de valor y grupos de interés", d: "30–40 min · equipos interfuncionales · Finanzas · Operaciones · Riesgos · Sostenibilidad", c: "Manual §7.5 paso 1" },
      en: { t: "Map value chain and stakeholders", d: "30–40 min · cross-functional teams · Finance · Operations · Risk · Sustainability", c: "Handbook §7.5 step 1" },
    },
    2: {
      es: { t: "Lista larga de temas e IROs", d: "30 min · consolidar temas ESG incluyendo calidad del aire del piloto", c: "Manual §7.5 paso 2" },
      en: { t: "Long list of topics and IROs", d: "30 min · consolidate ESG topics including air-quality pilot themes", c: "Handbook §7.5 step 2" },
    },
    3: {
      es: { t: "Puntuar materialidad de impacto (inside-out)", d: "45 min · escala acordada en taller", c: "Manual §7.5 paso 3" },
      en: { t: "Score inside-out impact materiality", d: "45 min · scale agreed in workshop", c: "Handbook §7.5 step 3" },
    },
    4: {
      es: { t: "Puntuar materialidad financiera (outside-in)", d: "45 min · riesgos y oportunidades", c: "Manual §7.5 paso 4" },
      en: { t: "Score outside-in financial materiality", d: "45 min · risks and opportunities", c: "Handbook §7.5 step 4" },
    },
    5: {
      es: { t: "Graficar matriz dual y probar umbrales", d: "30–40 min · zona de prioridad (doble materialidad)", c: "Manual §7.5 paso 5" },
      en: { t: "Plot dual matrix and test thresholds", d: "30–40 min · priority zone (dual materiality)", c: "Handbook §7.5 step 5" },
    },
  };

  function lang() {
    return document.documentElement.lang === "en" ? "en" : "es";
  }

  function setLang(next) {
    document.documentElement.lang = next;
    localStorage.setItem(LS_LANG, next);
    document.getElementById("btn-lang-es").setAttribute("aria-pressed", next === "es");
    document.getElementById("btn-lang-en").setAttribute("aria-pressed", next === "en");
    renderArch(document.querySelector(".layer-btn[aria-pressed='true']")?.dataset.layer || "l2");
    updateMatDetail();
  }

  function setMode(mode) {
    document.body.classList.toggle("room-mode", mode === "room");
    document.body.classList.toggle("reader-mode", mode === "reader");
    const vp = document.getElementById("viewport");
    vp.classList.toggle("room-mode", mode === "room");
    vp.classList.toggle("reader-mode", mode === "reader");
    document.getElementById("btn-room").setAttribute("aria-pressed", mode === "room");
    document.getElementById("btn-reader").setAttribute("aria-pressed", mode === "reader");
    localStorage.setItem(LS_MODE, mode);
    if (mode === "room") {
      slides.forEach((s, j) => {
        s.style.display = "";
        s.classList.toggle("active", j === idx);
      });
      scaleStage();
    } else {
      slides.forEach((s) => {
        s.style.display = "flex";
        s.classList.add("active");
      });
    }
  }

  function show(i) {
    if (!document.body.classList.contains("room-mode")) return;
    idx = (i + slides.length) % slides.length;
    const change = () => {
      slides.forEach((s, j) => {
        s.classList.toggle("active", j === idx);
        s.style.setProperty("--vt-slide", j === idx ? "active-slide" : "none");
      });
      document.querySelectorAll(".chapter-rail button").forEach((b, j) => {
        b.setAttribute("aria-current", j === idx ? "true" : "false");
      });
      animateKpisForSlide(slides[idx]);
    };
    if (document.startViewTransition && !staticMode) {
      document.startViewTransition(change);
    } else change();
  }

  function scaleStage() {
    if (!document.body.classList.contains("room-mode")) return;
    const frame = document.getElementById("frame");
    const stage = document.getElementById("stage");
    const w = 1920;
    const h = 1080;
    const pad = 20;
    const availW = window.innerWidth - pad * 2 - 48;
    const availH = window.innerHeight - 52 - pad * 2;
    const scale = Math.min(availW / w, availH / h, 1);
    frame.style.width = w * scale + "px";
    frame.style.height = h * scale + "px";
    stage.style.transform = "scale(" + scale + ")";
  }

  function getByPath(obj, path) {
    return path.split(".").reduce((o, k) => (o && o[k] != null ? o[k] : null), obj);
  }

  function bindKpis(data) {
    kpiData = data;
    document.querySelectorAll("[data-kpi]").forEach((el) => {
      const v = getByPath(data, el.dataset.kpi);
      if (v != null) {
        el.dataset.raw = String(v);
        if (staticMode) el.textContent = v;
      }
    });
    document.querySelectorAll("[data-kpi-text]").forEach((el) => {
      const v = getByPath(data, el.dataset.kpiText);
      if (v != null) el.textContent = v;
    });
    buildKpiCards(data);
    if (staticMode) finalizeAllKpis();
    else animateKpisForSlide(slides[idx]);
  }

  function buildKpiCards(data) {
    const grid = document.getElementById("kpi-grid");
    if (!grid) return;
    const items = [
      { key: "attendees", raw: data.programme.executive_workshop_attendees, es: "asistentes al taller ejecutivo", en: "executive workshop attendees", src: "Manual — KPIs" },
      { key: "attend", raw: "≥" + data.kpis_pilot.attendance_rate_pct + "%", es: "meta de asistencia", en: "attendance target", src: "Manual — KPIs" },
      { key: "sandbox", raw: "≥" + data.kpis_pilot.sandbox_commitments_min, es: "compromisos sandbox", en: "sandbox commitments", src: "Manual — KPIs" },
      { key: "pilots", raw: data.programme.pilot_end_users_q1, es: "usuarios finales piloto Q1", en: "Q1 pilot end users", src: "Manual — piloto" },
      { key: "days", raw: data.programme.sandbox_days_min + "–" + data.programme.sandbox_days_max, es: "días de sandbox", en: "sandbox days", src: "Manual — ciclo" },
      { key: "sat", raw: "≥" + data.kpis_pilot.satisfaction_min + "/" + data.kpis_pilot.satisfaction_scale, es: "satisfacción facilitación", en: "facilitation satisfaction", src: "Manual — KPIs" },
    ];
    grid.innerHTML = items
      .map(
        (it) =>
          `<article class="kpi-card" data-kpi-card="${it.key}">
            <span class="kpi-val" data-count-raw="${it.raw}">${staticMode ? it.raw : "0"}</span>
            <p class="kpi-lbl lang-es">${it.es} <button type="button" class="src-chip" data-cite="${it.src}">ⓘ</button></p>
            <p class="kpi-lbl lang-en">${it.en} <button type="button" class="src-chip" data-cite="${it.src}">ⓘ</button></p>
          </article>`
      )
      .join("");
    bindSourceChips(grid);
  }

  function parseCountRaw(raw) {
    const m = String(raw).match(/^≥?(\d+)/);
    if (m) return { prefix: raw.startsWith("≥") ? "≥" : "", target: parseInt(m[1], 10), suffix: raw.slice(m[0].length) };
    return { prefix: "", target: null, suffix: raw };
  }

  function animateCount(el, raw) {
    const s = String(raw);
    if (staticMode || /[–\-–]/.test(s) || /[^\d≥%]/.test(s.replace(/^≥/, "").replace(/%$/, ""))) {
      el.textContent = raw;
      return;
    }
    const parsed = parseCountRaw(raw);
    if (parsed.target == null) {
      el.textContent = raw;
      return;
    }
    const duration = 900;
    const start = performance.now();
    function frame(t) {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = parsed.prefix + Math.round(parsed.target * eased) + parsed.suffix;
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = raw;
    }
    requestAnimationFrame(frame);
  }

  function animateKpisForSlide(slide) {
    if (!slide || staticMode) return;
    slide.querySelectorAll("[data-count-raw]").forEach((el) => animateCount(el, el.dataset.countRaw));
    slide.querySelectorAll("[data-kpi]").forEach((el) => {
      if (el.dataset.raw) animateCount(el, el.dataset.raw);
    });
  }

  function finalizeAllKpis() {
    document.querySelectorAll("[data-count-raw]").forEach((el) => {
      el.textContent = el.dataset.countRaw;
    });
    document.querySelectorAll("[data-kpi]").forEach((el) => {
      if (el.dataset.raw) el.textContent = el.dataset.raw;
    });
  }

  function openDrawer(text) {
    const drawer = document.getElementById("source-drawer");
    document.getElementById("source-drawer-text").textContent = text || "";
    drawer.classList.add("open");
    drawer.setAttribute("aria-hidden", "false");
  }

  function closeDrawer() {
    const drawer = document.getElementById("source-drawer");
    drawer.classList.remove("open");
    drawer.setAttribute("aria-hidden", "true");
  }

  function bindSourceChips(root) {
    (root || document).querySelectorAll(".src-chip").forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        openDrawer(btn.dataset.cite || "");
      });
    });
  }

  function renderArch(layerId) {
    const L = ARCH[layerId];
    if (!L) return;
    const block = document.getElementById("arch-detail");
    if (!block) return;
    const l = lang();
    const d = L[l];
    block.innerHTML = `
      <h3>${d.title}</h3>
      <p class="lede">${d.flow}</p>
      <dl class="arch-kv">
        <dt class="lang-es">Unidades</dt><dt class="lang-en">Units</dt><dd>${d.units}</dd>
        <dt class="lang-es">Cadencia</dt><dt class="lang-en">Cadence</dt><dd>${d.cadence}</dd>
        <dt class="lang-es">Roles</dt><dt class="lang-en">Roles</dt><dd>${d.roles}</dd>
        <dt class="lang-es">Entregables</dt><dt class="lang-en">Deliverables</dt><dd>${d.outputs}</dd>
      </dl>
      <button type="button" class="src-chip" data-cite="${d.cite}">ⓘ <span class="lang-es">Fuente</span><span class="lang-en">Source</span></button>`;
    bindSourceChips(block);
  }

  function initArch() {
    document.querySelectorAll(".layer-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".layer-btn").forEach((b) => b.setAttribute("aria-pressed", "false"));
        btn.setAttribute("aria-pressed", "true");
        renderArch(btn.dataset.layer);
      });
    });
    renderArch("l2");
  }

  function initRoles() {
    const tabs = document.querySelectorAll(".role-tabs button");
    const panels = document.querySelectorAll(".role-panel");
    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        tabs.forEach((t) => t.setAttribute("aria-selected", "false"));
        tab.setAttribute("aria-selected", "true");
        panels.forEach((p) => p.classList.toggle("active", p.id === "role-" + tab.dataset.role));
      });
    });
  }

  let matStepId = "1";
  let matNodeId = "q1";

  function updateMatDetail() {
    const el = document.getElementById("mat-detail");
    if (!el) return;
    const l = lang();
    const step = MAT_STEPS[matStepId][l];
    const node = MAT_NODES[matNodeId][l];
    el.innerHTML = `
      <p><strong class="lang-es">Paso activo:</strong><strong class="lang-en">Active step:</strong> ${step.t}</p>
      <p>${step.d}</p>
      <p style="margin-top:8px"><strong class="lang-es">Tema matriz:</strong><strong class="lang-en">Matrix topic:</strong> ${node.t} — ${node.d}</p>
      <button type="button" class="src-chip" data-cite="${node.c}">ⓘ</button>`;
    bindSourceChips(el);
  }

  function initMat() {
    document.querySelectorAll(".mat-step").forEach((step) => {
      step.addEventListener("click", () => {
        matStepId = step.dataset.step;
        document.querySelectorAll(".mat-step").forEach((s) => s.classList.toggle("active", s === step));
        updateMatDetail();
      });
    });
    document.querySelectorAll(".mat-node").forEach((node) => {
      node.addEventListener("click", () => {
        matNodeId = node.dataset.node;
        document.querySelectorAll(".mat-node").forEach((n) => n.classList.toggle("active", n === node));
        updateMatDetail();
      });
    });
    document.querySelector(".mat-step")?.classList.add("active");
    document.querySelector(".mat-node")?.classList.add("active");
    updateMatDetail();
  }

  function initChecklist() {
    const saved = JSON.parse(localStorage.getItem(LS_CHECK) || "{}");
    document.querySelectorAll(".checklist input").forEach((input) => {
      if (saved[input.id]) input.checked = true;
      input.addEventListener("change", () => {
        saved[input.id] = input.checked;
        localStorage.setItem(LS_CHECK, JSON.stringify(saved));
      });
    });
  }

  function buildChapterRail() {
    const rail = document.getElementById("chapter-rail");
    if (!rail) return;
    slides.forEach((s, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.title = s.dataset.chapter || String(i + 1);
      b.textContent = String(i + 1).padStart(2, "0");
      b.addEventListener("click", () => show(i));
      rail.appendChild(b);
    });
  }

  document.getElementById("btn-lang-es").addEventListener("click", () => setLang("es"));
  document.getElementById("btn-lang-en").addEventListener("click", () => setLang("en"));
  document.getElementById("btn-room").addEventListener("click", () => setMode("room"));
  document.getElementById("btn-reader").addEventListener("click", () => setMode("reader"));

  document.getElementById("source-drawer-close").addEventListener("click", closeDrawer);

  document.addEventListener("keydown", (e) => {
    if (!document.body.classList.contains("room-mode")) return;
    if (e.key === "ArrowRight" || e.key === " ") {
      e.preventDefault();
      show(idx + 1);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      show(idx - 1);
    }
    if (e.key === "Escape") closeDrawer();
  });

  let touchX = null;
  document.getElementById("stage")?.addEventListener("touchstart", (e) => {
    touchX = e.changedTouches[0].clientX;
  });
  document.getElementById("stage")?.addEventListener("touchend", (e) => {
    if (touchX == null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 60) show(idx + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  window.addEventListener("resize", scaleStage);

  buildChapterRail();
  bindSourceChips(document);
  initArch();
  initRoles();
  initMat();
  initChecklist();

  setLang(localStorage.getItem(LS_LANG) || "es");
  setMode(localStorage.getItem(LS_MODE) || "room");

  fetch("data/kpis.json")
    .then((r) => r.json())
    .then(bindKpis)
    .catch(() => {
      const emb = document.getElementById("kpi-embedded");
      if (emb) bindKpis(JSON.parse(emb.textContent));
    });

  show(0);
  scaleStage();
})();