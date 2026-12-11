import { initGlobe, buildGlobeFallbackSvg } from "./globe.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const params = new URLSearchParams(location.search);
const reduceMotion = params.has("rm") || params.has("print") || matchMedia("(prefers-reduced-motion: reduce)").matches;
const stillMode = params.has("still") || reduceMotion;
const forceFallback = params.has("still") || params.has("rm") || params.has("print");

let DATA = null;
let lang = localStorage.getItem("rein-d1-lang") === "es" ? "es" : "en";
let slideIndex = 0;
let globeApi = null;
let lastSourceId = null;

const SOURCE_INDEX = new Map();

function t(path) {
  const parts = path.split(".");
  let o = DATA;
  for (const p of parts) {
    if (!o) return "";
    o = o[p];
  }
  if (typeof o === "string") return o;
  return o?.[`${lang === "es" ? "label_es" : "label_en"}`] ?? o?.display ?? "";
}

function registerSources() {
  SOURCE_INDEX.clear();
  const h = DATA.headline;
  Object.entries(h).forEach(([key, row]) => {
    SOURCE_INDEX.set(`headline.${key}`, row);
  });
  DATA.hubs.forEach((hub) => SOURCE_INDEX.set(`hub.${hub.id}`, hub));
  SOURCE_INDEX.set("close_2027", DATA.close_2027);
  SOURCE_INDEX.set("about_rein", DATA.about_rein);
  SOURCE_INDEX.set("capital", {
    source_chapter: "Chapter 03 · Capital",
    source_chapter_es: "Capítulo 03 · Capital",
    sourceTitleEn: "Capital mobilised",
    sourceTitleEs: "Capital movilizado",
    source_url: "https://decks.cleantechhub.net/rein-yir-2026/#capital",
    sourceNoteEn: `${DATA.capital_breakdown[0]?.display} total — FIBRA fact sheet v3f, 26 Nov 2026.`,
    sourceNoteEs:
      "Total US$42,2M — suma de equity, deuda, grants y premios reportados públicamente. FIBRA fact sheet v3f, 26 nov 2026.",
  });
}

function renderDrawerContent(sourceId) {
  const row = SOURCE_INDEX.get(sourceId);
  if (!row) return;
  const es = lang === "es";
  const title = es
    ? row.sourceTitleEs || row.country_es || row.source_chapter_es || row.source_chapter || "Fuente"
    : row.sourceTitleEn || row.country_en || row.source_chapter || "Source";
  $("#drawer-title").textContent = title;
  $("#drawer-chapter").textContent = es
    ? row.source_chapter_es || row.source_chapter || ""
    : row.source_chapter || "";
  $("#drawer-verify").textContent = es
    ? row.sourceNoteEs || row.verification_es || row.story_body_es || row.verification || ""
    : row.sourceNoteEn || row.verification || row.story_body_en || "";
  const link = $("#drawer-link");
  link.href = row.source_url || DATA.meta.live_source;
  link.textContent = DATA.meta.drawer_link?.[lang] || (es ? "Abrir capítulo en vivo" : "Open live chapter");
}

function openDrawer(sourceId) {
  const row = SOURCE_INDEX.get(sourceId);
  if (!row) return;
  lastSourceId = sourceId;
  renderDrawerContent(sourceId);
  const drawer = $("#source-drawer");
  drawer.classList.add("open");
  drawer.setAttribute("aria-hidden", "false");
  requestAnimationFrame(() => {
    if (drawer.scrollWidth > drawer.clientWidth + 1) {
      drawer.style.width = `${drawer.clientWidth}px`;
    }
  });
}

function closeDrawer() {
  const drawer = $("#source-drawer");
  drawer.classList.remove("open");
  drawer.setAttribute("aria-hidden", "true");
}

function formatKpi(el) {
  const key = el.dataset.kpi;
  const part = el.dataset.part;
  const dec = Number(el.dataset.dec || 0);
  if (!DATA || !key) return;
  let val;
  if (key.startsWith("hub.")) {
    const id = key.split(".")[1];
    const hub = DATA.hubs.find((h) => h.id === id);
    val = hub?.[part];
    if (part === "hero") val = hub?.hero_stat?.display;
    else if (typeof val === "number") val = val;
    else val = hub?.hero_stat?.display;
  } else {
    const node = key.split(".").reduce((o, k) => o?.[k], DATA);
    if (part && node) val = node[part];
    else val = node?.display ?? node?.value;
  }
  if (val == null) return;
  if (typeof val === "number") {
    el.textContent = val.toLocaleString(lang === "es" ? "es" : "en-US", {
      minimumFractionDigits: dec,
      maximumFractionDigits: dec,
    });
  } else {
    el.textContent = String(val).replace(/^~+/, "");
  }
}

function hydrateKpis() {
  $$("[data-kpi]").forEach(formatKpi);
  document.body.classList.add("kpis-ready");
}

function applyI18n() {
  $$("[data-i18n]").forEach((el) => {
    const path = el.dataset.i18n;
    const parts = path.split(".");
    let field = parts.pop();
    if (lang === "es" && field.endsWith("_en")) field = field.replace(/_en$/, "_es");
    let o = DATA;
    for (const p of parts) o = o?.[p];
    if (!o) return;
    const text = o[field];
    if (typeof text === "string") el.textContent = text;
  });
  $$("[data-copy]").forEach((el) => {
    const row = DATA.copy?.[el.dataset.copy];
    if (row?.[lang]) el.textContent = row[lang];
  });
  $$("[data-i18n-html]").forEach((el) => {
    const key = el.dataset.i18nHtml;
    const arr = DATA[key]?.[lang === "es" ? "paras_es" : "paras_en"];
    if (arr) el.innerHTML = arr.map((p) => `<p>${p}</p>`).join("");
  });
  document.documentElement.lang = lang;
  $('[data-action="lang"]')?.setAttribute("aria-pressed", lang === "es" ? "true" : "false");
  $("#lang-label").textContent = lang === "es" ? "ES" : "EN";
  const c = CHROME[lang];
  const roomBtn = $('[data-action="mode"]');
  if (roomBtn) {
    roomBtn.textContent = document.body.classList.contains("room-mode") ? c.room : c.reader;
  }
  $$(".chapter-rail button").forEach((btn, i) => {
    if (c.chapters[i]) btn.textContent = c.chapters[i];
  });
  $$(".flip-toolbar button").forEach((btn, i) => {
    if (c.flip[i]) btn.textContent = c.flip[i];
  });
  const sub = $("#brand-subtitle");
  if (sub) sub.textContent = c.subtitle;
  hydrateKpis();
  updateDossier(DATA.hubs.find((h) => h.id === $(".story-rail button[aria-current='true']")?.dataset.hub) || DATA.hubs[0]);
  if ($("#source-drawer")?.classList.contains("open") && lastSourceId) {
    renderDrawerContent(lastSourceId);
  }
}

function setMode(room) {
  document.body.classList.toggle("room-mode", room);
  document.body.classList.toggle("reader-mode", !room);
  $('[data-action="mode"]')?.setAttribute("aria-pressed", room ? "true" : "false");
}

function goSlide(i, { animate = true } = {}) {
  const slides = $$(".slide");
  slideIndex = Math.max(0, Math.min(slides.length - 1, i));
  $$(".chapter-rail button").forEach((b, idx) => {
    b.setAttribute("aria-current", idx === slideIndex ? "true" : "false");
  });
  if (document.body.classList.contains("room-mode")) {
    const track = $(".slides-track");
    if (stillMode || !animate) track.style.transition = "none";
    else track.style.transition = "";
    track.style.transform = `translateX(-${slideIndex * 100}%)`;
    requestAnimationFrame(() => {
      if (stillMode || !animate) track.style.transition = "";
    });
    const slide = slides[slideIndex];
    $$(".reveal", slide).forEach((el, n) => {
      if (stillMode) el.classList.add("is-in");
      else setTimeout(() => el.classList.add("is-in"), 80 * n);
    });
  } else {
    slides[slideIndex]?.scrollIntoView({ behavior: stillMode ? "auto" : "smooth" });
  }
}

function updateDossier(hub) {
  if (!hub) return;
  $("#dossier-country").textContent = lang === "es" ? hub.country_es : hub.country_en;
  $("#dossier-stat").textContent = hub.hero_stat.display;
  $("#dossier-story-title").textContent = lang === "es" ? hub.story_title_es : hub.story_title_en;
  $("#dossier-story-body").textContent = lang === "es" ? hub.story_body_es : hub.story_body_en;
  $("#dossier-caption").textContent = lang === "es" ? hub.caption_es : hub.caption_en;
  const chip = $("#dossier-src");
  chip.dataset.source = `hub.${hub.id}`;
}

let renderGlobeFallback = null;

function initStoryMap() {
  const host = $("#globe-host");
  renderGlobeFallback = (active) => {
    const prev = host.querySelector(".globe-fallback-svg");
    prev?.remove();
    host.insertAdjacentHTML("beforeend", buildGlobeFallbackSvg(DATA.hubs, active));
    host.querySelectorAll("[data-hub]").forEach((node) => {
      node.addEventListener("click", () => selectRail(node.dataset.hub));
    });
  };
  if (forceFallback) {
    host.classList.add("is-fallback");
    renderGlobeFallback(DATA.hubs[0].id);
  } else {
    try {
      globeApi = initGlobe(host, DATA.hubs, {
        reduce: reduceMotion,
        onSelect: (hub) => selectRail(hub.id, false),
      });
    } catch {
      host.classList.add("is-fallback");
      renderGlobeFallback(DATA.hubs[0].id);
    }
  }
  $$(".story-rail button").forEach((btn) => {
    btn.addEventListener("click", () => selectRail(btn.dataset.hub));
  });
  selectRail(DATA.hubs[0].id);
}

function selectRail(id, spin = true) {
  $$(".story-rail button").forEach((b) => {
    b.setAttribute("aria-current", b.dataset.hub === id ? "true" : "false");
  });
  const hub = DATA.hubs.find((h) => h.id === id);
  updateDossier(hub);
  if (spin && globeApi) globeApi.selectHub(id, false);
  if (renderGlobeFallback) renderGlobeFallback(id);
}

let flipResort = null;

const CHROME = {
  en: {
    room: "Room",
    reader: "Reader",
    subtitle: "Direction 1 · Auditable Living Dossier",
    chapters: ["01 Cover", "02 About", "03 Network", "04 Capital", "05 Programmes", "06 Globe", "07 Hubs grid", "08 Impact", "09 Since 2019", "10 2027"],
    flip: ["By ventures", "By CLP reach", "By country"],
    flipSub: {
      clp: "CLP apps",
      ventures: "Ventures",
      countryLine: (v, c) => `${v} ventures · ${c} CLP apps`,
    },
  },
  es: {
    room: "Sala",
    reader: "Lectura",
    subtitle: "Dirección 1 · Dossier Auditable",
    chapters: ["01 Portada", "02 Sobre REIN", "03 Red", "04 Capital", "05 Programas", "06 Globo", "07 Grid hubs", "08 Impacto", "09 Desde 2019", "10 2027"],
    flip: ["Por ventures", "Por alcance CLP", "Por país"],
    flipSub: {
      clp: "Postulaciones CLP",
      ventures: "Ventures",
      countryLine: (v, c) => `${v} ventures · ${c} postulaciones CLP`,
    },
  },
};

function initFlipGrid() {
  const grid = $("#hub-flip-grid");
  if (grid.dataset.ready) return;
  grid.dataset.ready = "1";
  const cards = DATA.hubs.map((hub) => {
    const card = document.createElement("article");
    card.className = "hub-flip-card";
    card.dataset.id = hub.id;
    card.dataset.ventures = String(hub.ventures_2026);
    card.dataset.clp = String(hub.clp_applications_2026);
    card.dataset.country = hub.country_en;
    card.innerHTML = `<h4>${hub.country_en}</h4><span class="metric" data-metric>—</span><p class="sub" data-sub></p><button type="button" class="src-chip" data-source="hub.${hub.id}" aria-label="Source">ⓘ</button>`;
    return card;
  });
  cards.forEach((c) => grid.appendChild(c));

  const views = {
    ventures: {
      label_en: "By 2026 ventures",
      label_es: "Por ventures 2026",
      sort: (a, b) => Number(b.dataset.ventures) - Number(a.dataset.ventures),
      metric: (c) => c.dataset.ventures,
      sub: (c) => `CLP apps: ${c.dataset.clp}`,
    },
    reach: {
      label_en: "By CLP 2026 reach",
      label_es: "Por alcance CLP 2026",
      sort: (a, b) => Number(b.dataset.clp) - Number(a.dataset.clp),
      metric: (c) => c.dataset.clp,
      sub: (c) => `Ventures: ${c.dataset.ventures}`,
    },
    country: {
      label_en: "By country A→Z",
      label_es: "Por país A→Z",
      sort: (a, b) => a.dataset.country.localeCompare(b.dataset.country),
      metric: (c) => c.dataset.ventures,
      subKey: "country",
    },
  };

  let viewKey = "ventures";

  function flipSubText(viewKey, card) {
    const c = CHROME[lang].flipSub;
    const v = card.dataset.ventures;
    const clp = card.dataset.clp;
    if (viewKey === "ventures") return `${c.clp}: ${clp}`;
    if (viewKey === "reach") return `${c.ventures}: ${v}`;
    return c.countryLine(v, clp);
  }

  function flipSort() {
    const view = views[viewKey];
    const items = [...grid.children];
    const firstRects = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    items.sort(view.sort);
    items.forEach((el) => {
      grid.appendChild(el);
      el.querySelector("[data-metric]").textContent = view.metric(el);
      el.querySelector("[data-sub]").textContent = flipSubText(viewKey, el);
      el.querySelector("h4").textContent = lang === "es"
        ? DATA.hubs.find((h) => h.id === el.dataset.id).country_es
        : el.dataset.country;
    });
    if (stillMode) return;
    const lastRects = new Map(items.map((el) => [el, el.getBoundingClientRect()]));
    items.forEach((el) => {
      const f = firstRects.get(el);
      const l = lastRects.get(el);
      const dx = f.left - l.left;
      const dy = f.top - l.top;
      el.style.transform = `translate(${dx}px,${dy}px)`;
      el.style.transition = "none";
    });
    requestAnimationFrame(() => {
      items.forEach((el) => {
        el.style.transition = "transform 0.55s cubic-bezier(0.22,1,0.36,1)";
        el.style.transform = "";
      });
    });
  }

  $$(".flip-toolbar button").forEach((btn) => {
    btn.addEventListener("click", () => {
      viewKey = btn.dataset.view;
      $$(".flip-toolbar button").forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      flipSort();
    });
  });
  flipResort = flipSort;
  flipSort();
}

function bindCapitalBars() {
  const list = $("#capital-bars");
  if (!list) return;
  list.innerHTML = DATA.capital_breakdown
    .map(
      (row) => `<div class="bar-row reveal"><span>${row.name}<br><small style="opacity:.7">${row.period}</small></span><div class="track"><div class="fill" style="width:${(row.share * 100).toFixed(1)}%"></div></div><strong>${row.display}</strong></div>`
    )
    .join("");
}

function wireEvents() {
  document.addEventListener("click", (ev) => {
    const chip = ev.target.closest("[data-source]");
    if (chip) {
      ev.preventDefault();
      openDrawer(chip.dataset.source);
    }
  });
  $('[data-action="close-drawer"]')?.addEventListener("click", closeDrawer);
  $('[data-action="lang"]')?.addEventListener("click", () => {
    lang = lang === "en" ? "es" : "en";
    localStorage.setItem("rein-d1-lang", lang);
    applyI18n();
    if (typeof flipResort === "function") flipResort();
  });
  $('[data-action="mode"]')?.addEventListener("click", () => {
    const room = !document.body.classList.contains("room-mode");
    setMode(room);
    const c = CHROME[lang];
    $('[data-action="mode"]').textContent = room ? c.room : c.reader;
    if (room) goSlide(slideIndex);
  });

  window.addEventListener("keydown", (ev) => {
    if (!document.body.classList.contains("room-mode")) return;
    if (ev.key === "ArrowRight" || ev.key === " " || ev.key === "PageDown") {
      ev.preventDefault();
      goSlide(slideIndex + 1);
    }
    if (ev.key === "ArrowLeft" || ev.key === "PageUp") {
      ev.preventDefault();
      goSlide(slideIndex - 1);
    }
    if (ev.key === "Escape") closeDrawer();
  });

  $(".deck-viewport")?.addEventListener("click", (ev) => {
    if (!document.body.classList.contains("room-mode")) return;
    if (ev.target.closest("button, a, .src-chip, canvas, #globe-host")) return;
    const x = ev.clientX / window.innerWidth;
    goSlide(slideIndex + (x > 0.55 ? 1 : x < 0.45 ? -1 : 0));
  });

  $$(".chapter-rail button").forEach((btn, i) => {
    btn.addEventListener("click", () => goSlide(i));
  });
}

async function boot() {
  if (stillMode) document.body.classList.add("still-mode");
  const res = await fetch("data/kpis.json");
  DATA = await res.json();
  registerSources();
  const readerDefault = params.has("rm") || params.has("print");
  setMode(!readerDefault);
  applyI18n();
  bindCapitalBars();
  initStoryMap();
  initFlipGrid();
  wireEvents();
  $$(".reveal").forEach((el) => {
    if (stillMode) el.classList.add("is-in");
  });
  goSlide(0, { animate: false });

  if (!reduceMotion && !stillMode) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("is-in");
        });
      },
      { threshold: 0.2 }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  }
}

boot();