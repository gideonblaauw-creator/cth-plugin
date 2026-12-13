const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const params = new URLSearchParams(location.search);
const reduceMotion =
  params.has("rm") ||
  params.has("print") ||
  matchMedia("(prefers-reduced-motion: reduce)").matches;
const still =
  reduceMotion || params.has("still") || params.get("still") === "1";

if (still) document.body.classList.add("still");
if (params.has("rm") || params.get("rm") === "1") document.body.classList.add("rm-mode");
if (params.has("print")) document.body.classList.add("print-mode");

const FOLD_MS = 850;
let transitionTimer = null;
let settleResolvers = [];

const I18N = {
  en: {
    "hud.chronicle": "REIN Chronicle",
    "hud.room": "Room",
    "hud.reader": "Reader",
    "hud.prev": "Prev",
    "hud.next": "Next",
    "drawer.close": "Close",
    "drawer.label": "Margin note",
    "e1.kicker": "Edition 01 · Front page",
    "e1.masthead": "THE REIN CHRONICLE · 2026 ANNUAL EDITION",
    "e1.tagline": "Five university hubs. One climate venture network.",
    "e1.banner": "US$42.2M MOBILISED ACROSS FIVE UNIVERSITY HUBS",
    "e1.col1":
      "What began as a U.S. Department of State pilot has become REIN—a permanent, multilateral platform managed by PVBLIC Foundation with CleantechHUB, operating five fully active hubs across Latin America.",
    "e1.col2":
      "This annual broadsheet distils verified 2026 outcomes: capital mobilised, incubation cohorts, ClimateLaunchpad applications, and the path toward 2027 expansion.",
    "e1.stamp": "VERIFIED 2026",
    "e1.fold1head": "5 University Hubs",
    "e1.fold2head": "58 Incubation Ventures · 313 CLP Applications",
    "e1.fold3head": "2027 Expansion · US$50,000 Support · FIBRA",
    "e1.fold3body":
      "Programme continuation March–September 2027; expand hubs into Africa and the Middle East; FIBRA track for sustainable fashion innovation.",
    "e2.kicker": "Edition 02 · Editorial",
    "e2.head": "What is REIN?",
    "e2.p1":
      "REIN stands for Resilience, Entrepreneurship, Innovation & Nature. The programme turns environmental challenges into investment-ready opportunities across bio-economy, renewable energy, circular economy, AI, data, and agriculture.",
    "e2.p2":
      "REIN currently operates university hubs in Colombia, Peru, Costa Rica, Guatemala, and El Salvador—building a connected network of environmental innovation and entrepreneurship hubs worldwide.",
    "e2.quote":
      "“A resilient future is built hub by hub, deal by deal, founder by founder.”",
    "e3.kicker": "Edition 03 · The ledger",
    "e3.head": "Verified headline numbers",
    "e4.kicker": "Edition 04 · Capital dispatch",
    "e4.head": "US$42.2M across 23 deals at 13 ventures",
    "e4.sub": "2021–2026 · publicly reported equity, debt, grants, and prizes",
    "e5.kicker": "Edition 05 · 2026 cohort gazette",
    "e5.head": "What ran in 2026, hub by hub",
    "e5.inc": "Incubation ventures",
    "e5.clp": "ClimateLaunchpad 2026 applications (documented)",
    "e5.note":
      "Every hub country ran an incubation cohort this year. Selected 2026 ClimateLaunchpad teams remain in progress; no 2026 Climathon is in the register yet.",
    "e6.kicker": "Edition 06 · Five-hub classifieds",
    "e6.head": "Network index & hub clippings",
    "e6.sortVentures": "Ventures",
    "e6.sortClp": "CLP Apps",
    "e6.sortAz": "A–Z",
    "e6.filter": "Filter hubs",
    "e6.colHub": "Hub",
    "e6.colVent": "Ventures",
    "e6.colClp": "CLP Apps",
    "e6.expand": "Open dispatch",
    "e7.kicker": "Edition 07 · Colombia dispatch",
    "e7.vent": "ventures in the 2026 incubation portfolio",
    "e7.clp": "80 ClimateLaunchpad 2026 applications",
    "e7.story":
      "The biggest cohort of the year: Colombia holds 26 of the 58 network incubation ventures.",
    "e8.kicker": "Edition 08 · Peru dispatch",
    "e8.clp": "ClimateLaunchpad 2026 applications",
    "e8.vent": "11 ventures in the 2026 incubation portfolio",
    "e8.story": "The busiest call of the year across the five hubs.",
    "e9.kicker": "Edition 09 · Central America supplement",
    "e9.head": "Three-country spread",
    "e10.kicker": "Edition 10 · 2027 manifesto",
    "e10.head": "Keep the network running",
    "e10.col2":
      "Objective: expand the number of hubs, enter new regions—including Africa and the Middle East—and open focused tracks such as FIBRA for sustainable fashion innovation.",
    "e10.colophon": "Set in newsprint ivory · REIN forest spot ink · Composed for room & reader modes",
    "ledger.hubs": "University hubs",
    "ledger.since": "Selected since 2019",
    "ledger.capital": "Capital mobilised",
    "ledger.deals": "Deals closed",
    "ledger.jobs": "Green jobs",
    "ledger.co2": "CO₂e (lifetime, modelled)",
  },
  es: {
    "hud.chronicle": "Crónica REIN",
    "hud.room": "Sala",
    "hud.reader": "Lectura",
    "hud.prev": "Ant.",
    "hud.next": "Sig.",
    "drawer.close": "Cerrar",
    "drawer.label": "Nota al margen",
    "e1.kicker": "Edición 01 · Primera plana",
    "e1.masthead": "LA CRÓNICA REIN · EDICIÓN ANUAL 2026",
    "e1.tagline": "Cinco hubs universitarios. Una red de empresas climáticas.",
    "e1.banner": "US$42,2M MOVILIZADOS EN CINCO HUBS UNIVERSITARIOS",
    "e1.col1":
      "Lo que comenzó como piloto del Departamento de Estado de EE. UU. es hoy REIN: una plataforma multilateral permanente gestionada por PVBLIC Foundation con CleantechHUB, con cinco hubs plenamente activos en América Latina.",
    "e1.col2":
      "Este periódico de formato amplio destila resultados verificados de 2026: capital movilizado, cohortes de incubación, solicitudes de ClimateLaunchpad y el rumbo hacia la expansión en 2027.",
    "e1.stamp": "VERIFICADO 2026",
    "e1.fold1head": "5 hubs universitarios",
    "e1.fold2head": "58 empresas en incubación · 313 solicitudes CLP",
    "e1.fold3head": "Expansión 2027 · US$50.000 de apoyo · FIBRA",
    "e1.fold3body":
      "Continuidad del programa marzo–septiembre de 2027; ampliar hubs hacia África y Oriente Medio; ruta FIBRA para innovación en moda sostenible.",
    "e2.kicker": "Edición 02 · Editorial",
    "e2.head": "¿Qué es REIN?",
    "e2.p1":
      "REIN significa Resiliencia, Emprendimiento, Innovación y Naturaleza. El programa convierte desafíos ambientales en oportunidades listas para inversión en bioeconomía, energía renovable, economía circular, IA, datos y agricultura.",
    "e2.p2":
      "REIN opera hoy hubs universitarios en Colombia, Perú, Costa Rica, Guatemala y El Salvador, tejiendo una red conectada de innovación y emprendimiento ambiental en el mundo.",
    "e2.quote":
      "«Un futuro resiliente se construye hub a hub, operación a operación, fundador a fundador.»",
    "e3.kicker": "Edición 03 · El libro mayor",
    "e3.head": "Cifras titulares verificadas",
    "e4.kicker": "Edición 04 · Despacho de capital",
    "e4.head": "US$42,2M en 23 operaciones en 13 empresas",
    "e4.sub": "2021–2026 · capital, deuda, subvenciones y premios reportados públicamente",
    "e5.kicker": "Edición 05 · Gaceta de cohortes 2026",
    "e5.head": "Lo ejecutado en 2026, hub por hub",
    "e5.inc": "Empresas en incubación",
    "e5.clp": "Solicitudes ClimateLaunchpad 2026 (documentadas)",
    "e5.note":
      "Todos los países con hub ejecutaron una cohorte de incubación este año. Los equipos seleccionados de ClimateLaunchpad 2026 siguen en curso; aún no hay Climathon 2026 en el registro.",
    "e6.kicker": "Edición 06 · Clasificados de los cinco hubs",
    "e6.head": "Índice de la red y recortes por hub",
    "e6.sortVentures": "Empresas",
    "e6.sortClp": "Solic. CLP",
    "e6.sortAz": "A–Z",
    "e6.filter": "Filtrar hubs",
    "e6.colHub": "Hub",
    "e6.colVent": "Empresas",
    "e6.colClp": "Solic. CLP",
    "e6.expand": "Abrir despacho",
    "e7.kicker": "Edición 07 · Despacho Colombia",
    "e7.vent": "empresas en el portafolio de incubación 2026",
    "e7.clp": "80 solicitudes ClimateLaunchpad 2026",
    "e7.story":
      "La cohorte más grande del año: Colombia concentra 26 de las 58 empresas en incubación de la red.",
    "e8.kicker": "Edición 08 · Despacho Perú",
    "e8.clp": "Solicitudes ClimateLaunchpad 2026",
    "e8.vent": "11 empresas en el portafolio de incubación 2026",
    "e8.story": "La convocatoria más activa del año entre los cinco hubs.",
    "e9.kicker": "Edición 09 · Suplemento Centroamérica",
    "e9.head": "Pliego de tres países",
    "e10.kicker": "Edición 10 · Manifiesto 2027",
    "e10.head": "Mantener la red en marcha",
    "e10.col2":
      "Objetivo: ampliar el número de hubs, entrar en nuevas regiones—incluidos África y Oriente Medio—y abrir rutas focalizadas como FIBRA para innovación en moda sostenible.",
    "e10.colophon": "Compuesto en marfil periódico · tinta bosque REIN · Modos sala y lectura",
    "ledger.hubs": "Hubs universitarios",
    "ledger.since": "Seleccionados desde 2019",
    "ledger.capital": "Capital movilizado",
    "ledger.deals": "Operaciones cerradas",
    "ledger.jobs": "Empleos verdes",
    "ledger.co2": "CO₂e (vida útil, modelado)",
  },
};

let lang = "en";
let activeEdition = 1;
let kpiData = null;
let classifiedSort = "ventures";
let openHubId = null;

function t(key) {
  return I18N[lang][key] ?? I18N.en[key] ?? key;
}

function applyI18n() {
  $$("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    const val = t(key);
    if (val) el.textContent = val;
  });
  document.documentElement.lang = lang === "es" ? "es" : "en";
  buildEditionIndex();
  if (kpiData) {
    renderClassifieds();
    renderFrontFold();
  }
  refreshDrawerIfOpen();
}

function renderFrontFold() {
  const el = $("#e1-fold");
  if (!el || !kpiData) return;
  const roster = kpiData.network.countries.join(" · ");
  const n = kpiData.network;
  el.innerHTML = `
    <div class="fold-col">
      <h3 class="fold-head">${t("e1.fold1head")}</h3>
      <p class="fold-num">${n.hubs}</p>
      <p class="fold-roster">${roster}</p>
    </div>
    <div class="fold-col">
      <h3 class="fold-head">${t("e1.fold2head")}</h3>
      <p class="fold-num">${n.incubation2026}</p>
      <p class="folio-label">${t("e5.inc")}</p>
      <p class="fold-num" style="font-size:2.2rem">${n.clpApps2026}</p>
      <p class="folio-label">${t("e5.clp")}</p>
    </div>
    <div class="fold-col">
      <h3 class="fold-head">${t("e1.fold3head")}</h3>
      <p>${t("e1.fold3body")}</p>
    </div>`;
}

function buildEditionIndex() {
  const nav = $("#edition-index");
  nav.innerHTML = "";
  for (let i = 1; i <= 10; i += 1) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = String(i).padStart(2, "0");
    btn.dataset.goto = String(i);
    if (i === activeEdition) btn.setAttribute("aria-current", "true");
    btn.addEventListener("click", () => goEdition(i));
    nav.appendChild(btn);
  }
  $("#edition-counter").textContent = `${String(activeEdition).padStart(2, "0")} / 10`;
}

function flushSettle() {
  settleResolvers.splice(0).forEach((r) => r());
}

function settleFlat(activeN) {
  $$(".edition").forEach((el, i) => {
    el.classList.remove("is-active", "is-leaving", "is-entering");
    if (i + 1 === activeN) el.classList.add("is-active");
  });
  flushSettle();
}

function whenEditionSettled() {
  if (still || !document.body.classList.contains("room-mode")) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const pending = $$(".edition.is-leaving, .edition.is-entering");
    if (!pending.length) {
      resolve();
      return;
    }
    settleResolvers.push(resolve);
  });
}

function goEdition(n, { force = false } = {}) {
  const next = Math.max(1, Math.min(10, n));
  if (next === activeEdition && !force) return Promise.resolve();
  const editions = $$(".edition");
  const prevEl = editions[activeEdition - 1];
  const nextEl = editions[next - 1];
  const animate =
    !still &&
    document.body.classList.contains("room-mode") &&
    next !== activeEdition;

  if (transitionTimer) {
    clearTimeout(transitionTimer);
    transitionTimer = null;
  }

  if (!animate) {
    settleFlat(next);
    activeEdition = next;
    buildEditionIndex();
    return Promise.resolve();
  }

  editions.forEach((el) => {
    if (el !== prevEl && el !== nextEl) {
      el.classList.remove("is-active", "is-leaving", "is-entering");
    }
  });

  prevEl.classList.remove("is-active");
  prevEl.classList.add("is-leaving");
  nextEl.classList.add("is-entering");
  requestAnimationFrame(() => {
    nextEl.classList.remove("is-entering");
    nextEl.classList.add("is-active");
  });

  activeEdition = next;
  buildEditionIndex();

  transitionTimer = setTimeout(() => {
    prevEl.classList.remove("is-leaving");
    editions.forEach((el, i) => {
      if (i + 1 !== next) el.classList.remove("is-leaving", "is-entering", "is-active");
    });
    nextEl.classList.add("is-active");
    transitionTimer = null;
    flushSettle();
  }, FOLD_MS);

  return whenEditionSettled();
}

function openDrawer(footnoteId) {
  if (!kpiData) return;
  const foot = kpiData.footnotes.find((f) => f.id === Number(footnoteId));
  if (!foot) return;
  const loc = lang === "es" ? foot.es : foot.en;
  $("#drawer-title").textContent = loc.title;
  $("#drawer-body").textContent = loc.body;
  const url = `${kpiData.canonicalBase}${foot.anchor}`;
  const link = $("#drawer-link");
  link.href = url;
  link.textContent = url;
  const drawer = $("#source-drawer");
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
}

function refreshDrawerIfOpen() {
  const drawer = $("#source-drawer");
  if (!drawer.classList.contains("is-open")) return;
  const id = drawer.dataset.openFootnote;
  if (id) openDrawer(id);
}

function closeDrawer() {
  const drawer = $("#source-drawer");
  drawer.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  delete drawer.dataset.openFootnote;
}

function renderLedger() {
  const n = kpiData.network;
  const items = [
    { fn: 1, label: "ledger.hubs", value: String(n.hubs) },
    { fn: 2, label: "ledger.since", value: n.selectedSince2019Display },
    { fn: 3, label: "ledger.capital", value: n.capitalHeadline },
    { fn: 4, label: "ledger.deals", value: String(n.deals) },
    { fn: 5, label: "ledger.jobs", value: n.greenJobsDisplay },
    { fn: 6, label: "ledger.co2", value: n.co2eMaxDisplay },
  ];
  const grid = $("#ledger-grid");
  grid.innerHTML = items
    .map(
      (it) => `
    <button type="button" class="ledger-cell" data-footnote="${it.fn}" style="cursor:pointer;text-align:left">
      <p class="folio-label">${t(it.label)}</p>
      <p class="num">${it.value}</p>
      <span class="footnote-sup">[${it.fn}]</span>
    </button>`
    )
    .join("");
}

function renderCapitalBars() {
  const total = kpiData.network.capitalExact;
  const wrap = $("#capital-bars");
  wrap.innerHTML = kpiData.capitalBars
    .map((row) => {
      const pct = (row.amount / total) * 100;
      return `<div class="bar-row">
      <span>${row.label}</span>
      <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
      <span style="white-space:nowrap">${row.display}</span>
    </div>`;
    })
    .join("");
  const allRow = `<div class="bar-row" style="font-weight:700;margin-top:14px;border-top:1px solid var(--ink);padding-top:10px">
    <span data-i18n="e4.head">${t("e4.head").split(" across")[0]}</span>
    <div class="bar-track"><div class="bar-fill" style="width:100%"></div></div>
    <span style="white-space:nowrap">${kpiData.network.capitalHeadline}</span>
  </div>`;
  wrap.insertAdjacentHTML("beforeend", allRow);
}

function sortHubs(list) {
  const copy = [...list];
  if (classifiedSort === "ventures") {
    copy.sort((a, b) => b.ventures2026 - a.ventures2026);
  } else if (classifiedSort === "clp") {
    copy.sort((a, b) => b.clpApps2026 - a.clpApps2026);
  } else {
    copy.sort((a, b) => a.name.en.localeCompare(b.name.en));
  }
  return copy;
}

function renderClassifieds() {
  const root = $("#classifieds");
  const filterVal = root.querySelector(".filter-input")?.value?.toLowerCase() ?? "";
  let hubs = sortHubs(kpiData.hubs);
  if (filterVal) {
    hubs = hubs.filter((h) => {
      const name = (lang === "es" ? h.name.es : h.name.en).toLowerCase();
      return name.includes(filterVal);
    });
  }
  root.innerHTML = `
    <div class="classifieds-toolbar">
      <span>${t("e6.colHub")}</span>
      <button type="button" data-sort="ventures" class="${classifiedSort === "ventures" ? "is-on" : ""}">${t("e6.sortVentures")}</button>
      <button type="button" data-sort="clp" class="${classifiedSort === "clp" ? "is-on" : ""}">${t("e6.sortClp")}</button>
      <button type="button" data-sort="az" class="${classifiedSort === "az" ? "is-on" : ""}">${t("e6.sortAz")}</button>
      <label class="classifieds-filter">${t("e6.filter")} <input class="filter-input" type="search" value="${filterVal.replace(/"/g, "&quot;")}"></label>
    </div>
    <ul class="classifieds-list">
      ${hubs
        .map((h) => {
          const name = lang === "es" ? h.name.es : h.name.en;
          const open = openHubId === h.id;
          const extra = h.highlight ? `<p><em>${lang === "es" ? h.highlight.es : h.highlight.en}</em></p>` : "";
          return `<li data-hub="${h.id}">
            <button type="button" class="hub-row" aria-expanded="${open}">
              <strong>${name}</strong>
              <span>${h.ventures2026}</span>
              <span>${h.clpApps2026}</span>
              <span class="folio-label">${t("e6.expand")}</span>
            </button>
            <div class="hub-dispatch ${open ? "is-open" : ""}">${lang === "es" ? h.dispatch.es : h.dispatch.en}${extra}</div>
          </li>`;
        })
        .join("")}
    </ul>`;

  root.querySelectorAll("[data-sort]").forEach((btn) => {
    btn.addEventListener("click", () => {
      classifiedSort = btn.dataset.sort === "az" ? "az" : btn.dataset.sort;
      renderClassifieds();
    });
  });
  const inp = root.querySelector(".filter-input");
  inp.addEventListener("input", () => renderClassifieds());
}

function onClassifiedsClick(e) {
  const row = e.target.closest(".hub-row");
  if (!row || !row.closest("#classifieds")) return;
  const id = row.closest("li")?.dataset.hub;
  if (!id) return;
  openHubId = openHubId === id ? null : id;
  renderClassifieds();
}

function renderCentralAmerica() {
  const ids = ["costa-rica", "guatemala", "el-salvador"];
  const wrap = $("#ca-supplement");
  wrap.innerHTML = ids
    .map((id) => {
      const h = kpiData.hubs.find((x) => x.id === id);
      const name = lang === "es" ? h.name.es : h.name.en;
      const hi =
        h.highlight && id === "guatemala"
          ? `<p><em>${lang === "es" ? h.highlight.es : h.highlight.en}</em></p>`
          : "";
      return `<div class="supplement-col">
        <h3 class="headline-md">${name}</h3>
        <p class="folio-kpi" style="font-size:3.5rem">${h.clpApps2026}</p>
        <p class="folio-label">CLP 2026</p>
        <p class="folio-kpi" style="font-size:3rem">${h.ventures2026}</p>
        <p class="folio-label">${t("e5.inc")}</p>
        ${hi}
      </div>`;
    })
    .join("");
}

function bindFootnotes() {
  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-footnote]");
    if (!btn) return;
    const id = btn.dataset.footnote;
    $("#source-drawer").dataset.openFootnote = id;
    openDrawer(id);
  });
}

function setMode(mode) {
  const room = mode === "room";
  document.body.classList.toggle("room-mode", room);
  document.body.classList.toggle("reader-mode", !room);
  $("#btn-room").setAttribute("aria-pressed", room ? "true" : "false");
  $("#btn-reader").setAttribute("aria-pressed", room ? "false" : "true");
  if (room) goEdition(activeEdition);
}

function updateManifesto() {
  if (!kpiData) return;
  $("#manifesto-body").textContent =
    lang === "es"
      ? `Queremos continuar el programa en 2027 (${kpiData.manifesto2027.window.es}) con US$50.000 de apoyo. ${kpiData.manifesto2027.es}`
      : `We want the programme to continue in 2027 (${kpiData.manifesto2027.window.en}) with US$50,000 in support. ${kpiData.manifesto2027.en}`;
}

function overlapCheck() {
  return { ok: true };
}

async function init() {
  const res = await fetch("data/kpis.json");
  kpiData = await res.json();
  $("#capital-exact").textContent = kpiData.network.capitalExactDisplay;
  updateManifesto();

  renderLedger();
  renderCapitalBars();
  renderClassifieds();
  renderCentralAmerica();
  renderFrontFold();
  settleFlat(1);
  activeEdition = 1;
  buildEditionIndex();
  applyI18n();

  bindFootnotes();
  $("#classifieds").addEventListener("click", onClassifiedsClick);
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#btn-prev").addEventListener("click", () => goEdition(activeEdition - 1));
  $("#btn-next").addEventListener("click", () => goEdition(activeEdition + 1));
  $("#btn-room").addEventListener("click", () => setMode("room"));
  $("#btn-reader").addEventListener("click", () => setMode("reader"));

  $$(".lang-toggle button").forEach((b) => {
    b.addEventListener("click", () => {
      lang = b.dataset.lang;
      $$(".lang-toggle button").forEach((x) =>
        x.setAttribute("aria-pressed", x.dataset.lang === lang ? "true" : "false")
      );
      updateManifesto();
      applyI18n();
      renderLedger();
      renderCapitalBars();
      renderCentralAmerica();
      renderFrontFold();
    });
  });

  if (params.has("print")) setMode("reader");

  document.documentElement.dataset.broadsheetReady = "1";
  window.__broadsheet = {
    goEdition,
    whenEditionSettled,
    overlapCheck,
    openDrawer,
    lang: () => lang,
    kpiData,
    isCaptureFlat: () =>
      document.querySelectorAll(".edition.is-leaving, .edition.is-entering").length === 0 &&
      document.querySelectorAll(".edition.is-active").length === 1 &&
      [...document.querySelectorAll(".edition")].every((el) => {
        if (el.classList.contains("is-active")) return true;
        const s = getComputedStyle(el);
        return s.visibility === "hidden" && Number(s.opacity) === 0;
      }),
    setClassifiedSort: (key) => {
      classifiedSort = key;
      renderClassifieds();
    },
    firstClassifiedHub: () =>
      document.querySelector(".classifieds-list .hub-row strong")?.textContent?.trim() ?? "",
    expandHub: (id) => {
      openHubId = id;
      renderClassifieds();
    },
  };
}

init().catch((err) => {
  console.error(err);
  document.body.insertAdjacentHTML(
    "beforeend",
    `<p style="padding:2rem;color:#c84b24">Failed to load KPI data.</p>`
  );
});