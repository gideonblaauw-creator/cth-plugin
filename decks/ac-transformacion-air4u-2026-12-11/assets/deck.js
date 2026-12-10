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

  const AGENDA_ITEMS = [
    { es: { t: "Propósito y tesis de valor", d: "Vender la decisión de cúpula, no solo el reporte.", m: "Manual §2 · §6.1" }, en: { t: "Purpose and value thesis", d: "Sell the executive decision, not the report alone.", m: "Handbook §2 · §6.1" } },
    { es: { t: "Roles y arquitectura L1→L3", d: "Cuatro lentes + flujo Air4U → Datalab → salidas ESG.", m: "Manual §2 · §5 RACI" }, en: { t: "Roles and L1→L3 architecture", d: "Four lenses + Air4U → Datalab → ESG outputs flow.", m: "Handbook §2 · §5 RACI" } },
    { es: { t: "Ciclo piloto y KPIs", d: "Reto → taller → sandbox → carta con metas verificadas.", m: "Manual §3 · §11 KPIs" }, en: { t: "Pilot cycle and KPIs", d: "Challenge → workshop → sandbox → charter with verified targets.", m: "Handbook §3 · §11 KPIs" } },
    { es: { t: "Calendario ene./feb. 2027", d: "Convocatoria ≥2 semanas antes del taller ejecutivo.", m: "Desk Brief · Manual §10" }, en: { t: "Jan./Feb. 2027 calendar", d: "Convocatoria ≥2 weeks before executive workshop.", m: "Desk Brief · Handbook §10" } },
    { es: { t: "Seis decisiones de planificación", d: "Marcar en sala con Andrea esta mañana.", m: "Manual §14–15" }, en: { t: "Six planning decisions", d: "Mark in room with Andrea this morning.", m: "Handbook §14–15" } },
    { es: { t: "Doble materialidad §7.5", d: "5 pasos + matriz 2×2 en vivo (3 h–3 h 20 min).", m: "Manual §7.5" }, en: { t: "Dual materiality §7.5", d: "5 steps + live 2×2 matrix (3 h–3 h 20 min).", m: "Handbook §7.5" } },
    { es: { t: "Honorarios y checklist", d: "Honorarios por definir con Andrea · cierre conjunto.", m: "Desk Brief §4" }, en: { t: "Fees and checklist", d: "Fees to be defined with Andrea · joint close.", m: "Desk Brief §4" } },
  ];

  const ROLE_DATA = {
    ac: {
      es: { headline: "AC Transformación — Gobernanza Fase 2", mandate: "Liderazgo Andrea: RACI, Carta de Sostenibilidad e informe al usuario final.", items: ["Validar Opción B — Charter complete.", "RACI con nombres (tres partes).", "Propiedad de carta y cadencia de comité.", "Alinear honorarios con Andrea."], deliver: "Carta + informe extracto auditables.", handoff: ["Air4U", "→", "Datalab", "→", "Usuario final"] },
      en: { headline: "AC Transformación — Phase 2 governance", mandate: "Led by Andrea: RACI, Sustainability Charter, report to the end user.", items: ["Validate Option B — Charter complete.", "RACI with names (three parties).", "Charter ownership and committee cadence.", "Align fees with Andrea."], deliver: "Charter + auditable report excerpt.", handoff: ["Air4U", "→", "Datalab", "→", "End user"] },
    },
    air4u: {
      es: { headline: "Air4U — L1 Captura", mandate: "Sensores, purificación y tres fuentes en el taller.", items: ["Hardware en sitio del usuario final.", "Lecturas sandbox 30–60 días.", "Series a Datalab (L2).", "Soporte tema aire §7.5."], deliver: "Series crudas + metadatos de sitio.", handoff: ["Usuario final", "→", "Datalab", "→", "AC"] },
      en: { headline: "Air4U — L1 capture", mandate: "Sensors, purification, three sources in workshop.", items: ["Hardware on end-user site.", "30–60 day sandbox reads.", "Series to Datalab (L2).", "Air theme support §7.5."], deliver: "Raw series + site metadata.", handoff: ["End user", "→", "Datalab", "→", "AC"] },
    },
    datalab: {
      es: { headline: "CTH Datalab — L2 Curaduría", mandate: "Custodia, QA/QC, catálogo y tableros Fase 1.", items: ["Ingesta tres fuentes Air4U.", "Data steward + traza ⓘ.", "Kickoff y office hours.", "Extractos hacia L3."], deliver: "Datasets curados + dashboards.", handoff: ["Air4U", "→", "Usuario final", "→", "AC"] },
      en: { headline: "CTH Datalab — L2 curation", mandate: "Custody, QA/QC, catalog, Phase 1 dashboards.", items: ["Ingest three Air4U sources.", "Data steward + ⓘ trace.", "Kickoff and office hours.", "Extracts toward L3."], deliver: "Curated datasets + dashboards.", handoff: ["Air4U", "→", "End user", "→", "AC"] },
    },
    enduser: {
      es: { headline: "Usuario final", mandate: "Patrocinador piloto Q1 (1–3) calidad del aire.", items: ["Reto 1–2 semanas previas.", "Compromisos sandbox ≥3.", "Mesas 5–6 en taller.", "Valida extracto carta."], deliver: "Decisión de cúpula con datos creíbles.", handoff: ["Air4U", "→", "Datalab", "→", "AC"] },
      en: { headline: "End user", mandate: "Q1 pilot sponsor (1–3) air quality.", items: ["Challenge 1–2 weeks prior.", "≥3 sandbox commitments.", "Tables of 5–6 at workshop.", "Validate charter excerpt."], deliver: "Executive decision on credible data.", handoff: ["Air4U", "→", "Datalab", "→", "AC"] },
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
    renderArch(document.querySelector(".pipe-node[aria-pressed='true']")?.dataset.layer || "l2");
    renderRolePanel(document.querySelector(".role-tabs button[aria-selected='true']")?.dataset.role || "ac");
    updateMatDetail();
    updateAgendaPreview(agendaIdx);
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
      triggerKpiEntrance(slides[idx]);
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
    const chromeH = document.querySelector(".deck-chrome")?.offsetHeight || 56;
    document.documentElement.style.setProperty("--chrome-h", chromeH + "px");
    const availH = window.innerHeight - chromeH - pad * 2 - 8;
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
        el.textContent = v;
      }
    });
    document.querySelectorAll("[data-kpi-text]").forEach((el) => {
      const v = getByPath(data, el.dataset.kpiText);
      if (v != null) el.textContent = v;
    });
    buildKpiCards(data);
    renderRolePanel(document.querySelector(".role-tabs button[aria-selected='true']")?.dataset.role || "ac");
    updateAgendaPreview(agendaIdx);
    updateChecklistCount();
    triggerKpiEntrance(slides[idx]);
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
            <span class="kpi-val" data-count-raw="${it.raw}">${it.raw}</span>
            <p class="kpi-lbl lang-es">${it.es} <button type="button" class="src-chip" data-cite="${it.src}">ⓘ</button></p>
            <p class="kpi-lbl lang-en">${it.en} <button type="button" class="src-chip" data-cite="${it.src}">ⓘ</button></p>
          </article>`
      )
      .join("");
    bindSourceChips(grid);
  }

  function triggerKpiEntrance(slide) {
    if (!slide || staticMode) return;
    if (slide.getAttribute("data-cth-type") !== "key-facts") return;
    slide.querySelectorAll(".kpi-card").forEach((card, i) => {
      card.classList.remove("is-enter");
      void card.offsetWidth;
      setTimeout(() => card.classList.add("is-enter"), i * 60);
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
    const l = lang();
    const d = L[l];
    document.querySelectorAll(".pipe-node").forEach((b) => {
      b.setAttribute("aria-pressed", b.dataset.layer === layerId ? "true" : "false");
    });
    const cols = document.getElementById("arch-columns");
    if (!cols) return;
    const labels = {
      es: ["Entradas y unidades", "Gobernanza y QA/QC", "Entregable auditable"],
      en: ["Inputs and units", "Governance and QA/QC", "Auditable deliverable"],
    };
    const blocks = {
      es: [d.flow, `${d.roles} · ${d.cadence}`, d.outputs],
      en: [d.flow, `${d.roles} · ${d.cadence}`, d.outputs],
    };
    cols.innerHTML = labels[l]
      .map(
        (lab, i) =>
          `<article class="arch-col active" data-layer="${layerId}">
            <h4>${lab}</h4>
            <p>${blocks[l][i]}</p>
            ${i === 0 ? `<p><strong>${d.units}</strong></p>` : ""}
            ${i === 2 ? `<button type="button" class="src-chip" data-cite="${d.cite}">ⓘ</button>` : ""}
          </article>`
      )
      .join("");
    bindSourceChips(cols);
  }

  function initArch() {
    document.querySelectorAll(".pipe-node").forEach((btn) => {
      btn.addEventListener("click", () => renderArch(btn.dataset.layer));
    });
    renderArch("l2");
  }

  function renderRolePanel(roleId) {
    const mount = document.getElementById("role-mount");
    const R = ROLE_DATA[roleId];
    if (!mount || !R) return;
    const l = lang();
    const d = R[l];
    const fees =
      l === "es"
        ? (kpiData?.fees_es || "Honorarios por definir con Andrea")
        : (kpiData?.fees_en || "Fees to be defined with Andrea");
    mount.innerHTML = `
      <div class="role-copy">
        <h3 class="role-headline">${d.headline}</h3>
        <p class="role-mandate">${d.mandate}</p>
        <ol class="role-ol">${d.items.map((t) => `<li>${t}</li>`).join("")}</ol>
      </div>
      <div class="role-aside">
        <div class="deliver-card"><h4 class="lang-es">Entregables clave</h4><h4 class="lang-en">Key deliverables</h4><p>${d.deliver}</p></div>
        <div class="handoff-row">${d.handoff.map((x) => (x === "→" ? `<span class="handoff-arrow">→</span>` : `<span class="pill">${x}</span>`)).join("")}</div>
        <div class="fees-callout">${fees}</div>
        <button type="button" class="src-chip" data-cite="Desk Brief §4 · Manual §5 RACI">ⓘ</button>
      </div>`;
    bindSourceChips(mount);
  }

  function initRoles() {
    document.querySelectorAll(".role-tabs button").forEach((tab) => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".role-tabs button").forEach((t) => t.setAttribute("aria-selected", "false"));
        tab.setAttribute("aria-selected", "true");
        renderRolePanel(tab.dataset.role);
      });
    });
    renderRolePanel("ac");
  }

  let agendaIdx = 0;
  function updateAgendaPreview(i) {
    const box = document.getElementById("agenda-preview-body");
    if (!box) return;
    const item = AGENDA_ITEMS[i] || AGENDA_ITEMS[0];
    const l = lang();
    const d = item[l];
    box.innerHTML = `
      <h3>${d.t}</h3>
      <p class="body-copy">${d.d}</p>
      <div class="meta-row">
        <span class="pill pill--navy">11 Dec 2026 · 10:00–12:00 COT</span>
        <span class="pill lang-es">Holland House · Bogotá</span>
        <span class="pill lang-en">Holland House · Bogotá</span>
        <button type="button" class="src-chip" data-cite="${d.m}">ⓘ</button>
      </div>`;
    bindSourceChips(box);
    document.querySelectorAll(".chapter-list li").forEach((li, j) => li.classList.toggle("active", j === i));
  }

  function initAgenda() {
    document.querySelectorAll(".chapter-list li").forEach((li, i) => {
      li.addEventListener("mouseenter", () => updateAgendaPreview(i));
      li.addEventListener("focus", () => updateAgendaPreview(i));
      li.addEventListener("click", () => {
        agendaIdx = i;
        updateAgendaPreview(i);
      });
    });
    updateAgendaPreview(0);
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
      <p class="detail-title lang-es">Paso ${matStepId}: ${step.t}</p>
      <p class="detail-title lang-en">Step ${matStepId}: ${step.t}</p>
      <p class="body-copy">${step.d}</p>
      <p class="body-copy"><strong class="lang-es">Tema matriz:</strong><strong class="lang-en">Matrix topic:</strong> ${node.t}</p>
      <p class="body-copy">${node.d}</p>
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

  function updateChecklistCount() {
    const keys = ["chk-b", "chk-raci", "chk-date", "chk-pilot", "chk-fees"];
    let n = 0;
    keys.forEach((id) => {
      const el = document.getElementById(id);
      if (el?.checked) n++;
    });
    const html =
      lang() === "es"
        ? `${n} <span>/ 5 alineados hoy</span>`
        : `${n} <span>/ 5 aligned today</span>`;
    const c1 = document.getElementById("align-counter");
    const c2 = document.getElementById("align-counter-en");
    if (c1) c1.innerHTML = html;
    if (c2) c2.innerHTML = html;
  }

  function initChecklist() {
    const saved = JSON.parse(localStorage.getItem(LS_CHECK) || "{}");
    document.querySelectorAll(".checklist input").forEach((input) => {
      if (saved[input.id]) input.checked = true;
      input.addEventListener("change", () => {
        saved[input.id] = input.checked;
        const pair = input.id.replace(/-en$/, "");
        const alt = document.getElementById(input.id.endsWith("-en") ? pair : pair + "-en");
        if (alt) alt.checked = input.checked;
        localStorage.setItem(LS_CHECK, JSON.stringify(saved));
        updateChecklistCount();
      });
    });
    updateChecklistCount();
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
  initAgenda();
  initMat();
  initChecklist();

    setLang(localStorage.getItem(LS_LANG) || "es");
    updateChecklistCount();
  setMode(localStorage.getItem(LS_MODE) || "room");

  const emb = document.getElementById("kpi-embedded");
  if (emb) bindKpis(JSON.parse(emb.textContent));
  fetch("data/kpis.json")
    .then((r) => r.json())
    .then(bindKpis)
    .catch(() => {});

  show(0);
  scaleStage();
})();