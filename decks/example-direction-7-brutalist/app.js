const FLAP_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$.,~MT US€";

const I18N = {
  en: {
    "hud.room": "Room",
    "hud.reader": "Reader",
    "source.label": "SOURCE",
    "drawer.close": "[ CLOSE ]",
    "p01.tag": "POSTER 01 · DEPARTURE COVER",
    "p01.title": "REIN HUBS<br />2026 WRAPPED",
    "p01.lead": "Five university hubs. One climate venture network. Mechanical departure board — tap to flip.",
    "p01.flip": "[ FLIP BOARD ]",
    "p02.tag": "POSTER 02 · MANIFESTO",
    "p02.title": "WHAT IS REIN?",
    "p02.lead": "Resilience, Entrepreneurship, Innovation & Nature — from a U.S. Department of State pilot to a permanent multilateral platform with CleantechHUB.",
    "p02.b1": "STATE PILOT → PVBLIC + CLEANTECHHUB",
    "p02.b2": "5 UNIVERSITY HUBS · LATIN AMERICA",
    "p02.b3": "BIO-ECONOMY · CLEAN ENERGY · CIRCULAR · AI · AG",
    "p03.tag": "POSTER 03 · SPLIT-FLAP SCOREBOARD",
    "p03.title": "HEADLINE KPIs",
    "p03.reflip": "[ RE-FLIP ]",
    "p04.tag": "POSTER 04 · CAPITAL IMPACT",
    "p04.title": "CAPITAL IMPACT",
    "p04.lead": "23 deals at 13 ventures.",
    "p05.tag": "POSTER 05 · 2026 NUMBERS",
    "p05.incubation": "ventures in the 2026 incubation portfolio",
    "p05.clp": "documented ClimateLaunchpad 2026 applications",
    "p06.tag": "POSTER 06 · STACKABLE ZINE (5 HUBS)",
    "p06.title": "PICK A HUB",
    "p06.shuffle": "[ SHUFFLE STACK ]",
    "p07.tag": "POSTER 07 · COLOMBIA",
    "p07.lead": "ventures in the 2026 incubation portfolio — largest cohort",
    "p07.clp": "80 ClimateLaunchpad 2026 applications",
    "p08.tag": "POSTER 08 · PERU",
    "p08.country": "PERU",
    "p08.lead": "ClimateLaunchpad 2026 applications — busiest call across the network",
    "p08.inc": "11 ventures in the 2026 incubation portfolio",
    "p09.tag": "POSTER 09 · CENTRAL AMERICA TRIPTYCH",
    "p09.title": "CENTRAL AMERICA",
    "p10.tag": "POSTER 10 · 2027 NEXT STOP",
    "p10.title": "NEXT DEPARTURES",
    "p10.window": "March–September 2027 programme window",
    "p10.support": "US$50,000 in support to continue",
    "p10.flip": "[ FLIP BOARD ]",
  },
  es: {
    "hud.room": "Sala",
    "hud.reader": "Lectura",
    "source.label": "FUENTE",
    "drawer.close": "[ CERRAR ]",
    "p01.tag": "PÓSTER 01 · PORTADA DE SALIDA",
    "p01.title": "REIN HUBS<br />CIERRE 2026",
    "p01.lead": "Cinco hubs universitarios. Una red de ventures climáticas. Tablero mecánico de salidas — toca para voltear.",
    "p01.flip": "[ VOLTEAR TABLERO ]",
    "p02.tag": "PÓSTER 02 · MANIFIESTO",
    "p02.title": "¿QUÉ ES REIN?",
    "p02.lead": "Resiliencia, Emprendimiento, Innovación y Naturaleza — de un piloto del Departamento de Estado de EE. UU. a una plataforma multilateral permanente con CleantechHUB.",
    "p02.b1": "PILOTO ESTATAL → PVBLIC + CLEANTECHHUB",
    "p02.b2": "5 HUBS UNIVERSITARIOS · LATINOAMÉRICA",
    "p02.b3": "BIOECONOMÍA · ENERGÍA LIMPIA · CIRCULAR · IA · AGRO",
    "p03.tag": "PÓSTER 03 · MARCADOR SPLIT-FLAP",
    "p03.title": "KPIs PRINCIPALES",
    "p03.reflip": "[ RE-VOLTEAR ]",
    "p04.tag": "PÓSTER 04 · IMPACTO DE CAPITAL",
    "p04.title": "IMPACTO DE CAPITAL",
    "p04.lead": "23 operaciones en 13 ventures.",
    "p05.tag": "PÓSTER 05 · CIFRAS 2026",
    "p05.incubation": "ventures en la cartera de incubación 2026",
    "p05.clp": "aplicaciones documentadas a ClimateLaunchpad 2026",
    "p06.tag": "PÓSTER 06 · ZINE APILABLE (5 HUBS)",
    "p06.title": "ELIGE UN HUB",
    "p06.shuffle": "[ MEZCLAR PILA ]",
    "p07.tag": "PÓSTER 07 · COLOMBIA",
    "p07.lead": "ventures en incubación 2026 — la cohorte más grande",
    "p07.clp": "80 aplicaciones a ClimateLaunchpad 2026",
    "p08.tag": "PÓSTER 08 · PERÚ",
    "p08.country": "PERÚ",
    "p08.lead": "aplicaciones ClimateLaunchpad 2026 — la convocatoria más activa de la red",
    "p08.inc": "11 ventures en la cartera de incubación 2026",
    "p09.tag": "PÓSTER 09 · TRÍPTICO CENTROAMÉRICA",
    "p09.title": "CENTROAMÉRICA",
    "p10.tag": "PÓSTER 10 · PRÓXIMA PARADA 2027",
    "p10.title": "PRÓXIMAS SALIDAS",
    "p10.window": "Ventana del programa marzo–septiembre 2027",
    "p10.support": "US$50.000 de apoyo para continuar",
    "p10.flip": "[ VOLTEAR TABLERO ]",
  },
};

const qs = new URLSearchParams(location.search);
const stillMode = qs.has("still") || qs.has("rm");
const printMode = qs.has("print");
const forceRoom = qs.has("rm");

let DATA = null;
let lang = "en";
let currentPoster = 1;
let drawerSourceKey = null;
let zineOrder = [];
let zineFront = 0;

function t(key) {
  return I18N[lang][key] ?? I18N.en[key] ?? key;
}

function applyI18n() {
  document.documentElement.lang = lang;
  document.body.classList.toggle("lang-es", lang === "es");
  document.body.classList.toggle("lang-en", lang === "en");
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    const val = t(key);
    if (val.includes("<")) el.innerHTML = val;
    else el.textContent = val;
  });
  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.classList.toggle("on", btn.dataset.lang === lang);
  });
  if (DATA) {
    renderKpiBoard();
    renderZineTabs();
    renderZineCards();
    renderTriptych();
    if (drawerSourceKey) openDrawer(drawerSourceKey, true);
  }
}

function randomChar() {
  return FLAP_CHARS[Math.floor(Math.random() * FLAP_CHARS.length)];
}

function buildFlapTiles(text) {
  const frag = document.createDocumentFragment();
  for (const ch of text) {
    const tile = document.createElement("span");
    tile.className = "flap-tile" + (ch === " " ? " flap-tile--space" : "");
    if (ch === " ") {
      tile.style.minWidth = "16px";
      tile.style.width = "16px";
      frag.appendChild(tile);
      continue;
    }
    const inner = document.createElement("span");
    inner.className = "flap-inner";
    inner.dataset.target = ch;
    const top = document.createElement("span");
    top.className = "flap-face flap-top";
    top.textContent = ch;
    const bottom = document.createElement("span");
    bottom.className = "flap-face flap-bottom";
    bottom.textContent = ch;
    inner.append(top, bottom);
    tile.appendChild(inner);
    frag.appendChild(tile);
  }
  return frag;
}

function settleFlap(inner, ch) {
  inner.classList.remove("is-flipping");
  inner.querySelector(".flap-top").textContent = ch;
  inner.querySelector(".flap-bottom").textContent = ch;
}

function animateFlap(inner, duration = 900) {
  const target = inner.dataset.target;
  if (stillMode) {
    settleFlap(inner, target);
    return Promise.resolve();
  }
  inner.classList.add("is-flipping");
  const start = performance.now();
  return new Promise((resolve) => {
    function tick(now) {
      const top = inner.querySelector(".flap-top");
      const bottom = inner.querySelector(".flap-bottom");
      const c = randomChar();
      top.textContent = c;
      bottom.textContent = c;
      if (now - start >= duration) {
        settleFlap(inner, target);
        resolve();
        return;
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  });
}

async function flipRow(container) {
  const inners = [...container.querySelectorAll(".flap-inner")];
  await Promise.all(inners.map((inner, i) => animateFlap(inner, 700 + i * 40)));
}

function flapLine(text) {
  const row = document.createElement("div");
  row.className = "split-flap-row";
  row.appendChild(buildFlapTiles(text));
  return row;
}

function renderCoverFlaps() {
  const board = document.getElementById("cover-flap-board");
  board.replaceChildren();
  DATA.coverFlaps.forEach((line) => {
    const text = lang === "es" ? line.es : line.en;
    board.appendChild(flapLine(text));
  });
}

function renderKpiBoard() {
  const board = document.getElementById("kpi-flap-board");
  board.replaceChildren();
  DATA.scoreboard.forEach((kpi) => {
    const row = document.createElement("div");
    row.className = "split-flap-row";
    row.dataset.kpiId = kpi.id;
    const label = document.createElement("span");
    label.className = "split-flap-label";
    label.textContent = lang === "es" ? kpi.labelEs : kpi.labelEn;
    row.appendChild(label);
    row.appendChild(buildFlapTiles(kpi.value));
    const sticker = document.createElement("button");
    sticker.type = "button";
    sticker.className = "source-sticker";
    sticker.dataset.source = kpi.sourceKey;
    sticker.innerHTML = `ⓘ <span data-i18n="source.label">${lang === "es" ? "FUENTE" : "SOURCE"}</span>`;
    sticker.addEventListener("click", () => openDrawer(kpi.sourceKey));
    row.appendChild(sticker);
    board.appendChild(row);
  });
  bindSourceStickers(board);
}

function renderNextFlaps() {
  const board = document.getElementById("next-flap-board");
  board.replaceChildren();
  DATA.nextStop.flaps.forEach((f) => {
    board.appendChild(flapLine(lang === "es" ? f.es : f.en));
  });
}

function renderCapitalBars() {
  const max = DATA.capital.bars[0].amount;
  const root = document.getElementById("capital-bars");
  root.replaceChildren();
  DATA.capital.bars.forEach((bar) => {
    const row = document.createElement("div");
    row.className = "bar-row";
    const lab = document.createElement("div");
    lab.className = "bar-label";
    lab.textContent = lang === "es" ? bar.labelEs : bar.labelEn;
    const track = document.createElement("div");
    track.className = "bar-track";
    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = stillMode ? `${(bar.amount / max) * 100}%` : "0%";
    track.appendChild(fill);
    const amt = document.createElement("div");
    amt.className = "bar-amount";
    amt.textContent = bar.display;
    row.append(lab, track, amt);
    root.appendChild(row);
    if (!stillMode) {
      requestAnimationFrame(() => {
        fill.style.width = `${(bar.amount / max) * 100}%`;
      });
    }
  });
}

function renderZineTabs() {
  const tabs = document.getElementById("zine-tabs");
  tabs.replaceChildren();
  DATA.hubs.forEach((hub, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = lang === "es" ? hub.nameEs : hub.nameEn;
    btn.dataset.hub = hub.id;
    btn.classList.toggle("is-active", i === zineFront);
    btn.addEventListener("click", () => focusZine(i));
    tabs.appendChild(btn);
  });
}

function renderZineCards() {
  const stage = document.getElementById("zine-stage");
  stage.replaceChildren();
  if (!zineOrder.length) zineOrder = DATA.hubs.map((h) => h.id);
  zineOrder.forEach((hubId, stackIndex) => {
    const hub = DATA.hubs.find((h) => h.id === hubId);
    const card = document.createElement("article");
    card.className = "zine-card";
    card.dataset.hub = hubId;
    const depth = zineOrder.length - 1 - stackIndex;
    const isFront = stackIndex === zineFront;
    if (isFront) card.classList.add("is-front");
    card.style.transform = `translate(${depth * 14}px, ${depth * 12}px) rotate(${depth * -1.2}deg)`;
    card.style.zIndex = String(10 + stackIndex);
    card.innerHTML = `
      <h3 style="font-family:var(--display);font-size:48px;margin:0 0 12px;">${lang === "es" ? hub.nameEs : hub.nameEn}</h3>
      <p class="zine-card__ratio">${hub.incubation}/${hub.clpApps}</p>
      <p class="zine-card__sub">${lang === "es" ? hub.headlineEs : hub.headlineEn}</p>
      <p class="zine-card__sub" style="font-size:24px;">${lang === "es" ? hub.detailEs : hub.detailEn}</p>
    `;
    card.addEventListener("click", () => {
      const idx = zineOrder.indexOf(hubId);
      if (idx >= 0) focusZine(idx);
    });
    stage.appendChild(card);
  });
}

function focusZine(index) {
  zineFront = index;
  renderZineCards();
  renderZineTabs();
}

function shuffleZine() {
  for (let i = zineOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [zineOrder[i], zineOrder[j]] = [zineOrder[j], zineOrder[i]];
  }
  zineFront = 0;
  renderZineCards();
  renderZineTabs();
}

function renderTriptych() {
  const hubById = Object.fromEntries(DATA.hubs.map((h) => [h.id, h]));
  const cr = hubById["costa-rica"];
  const gt = hubById["guatemala"];
  const sv = hubById["el-salvador"];
  const root = document.getElementById("triptych");
  const cols = [
    {
      title: lang === "es" ? "Costa Rica" : "Costa Rica",
      nums: [`${cr.clpApps}`, `${cr.incubation}`],
      subs:
        lang === "es"
          ? ["aplicaciones CLP", "incubación"]
          : ["CLP apps", "incubation"],
    },
    {
      title: lang === "es" ? "Guatemala" : "Guatemala",
      nums: [`${gt.incubation}`, `${gt.clpApps}`],
      subs:
        lang === "es"
          ? ["incubación", "aplicaciones CLP · Piña & Kakaw"]
          : ["incubation", "CLP apps · Piña & Kakaw"],
    },
    {
      title: lang === "es" ? "El Salvador" : "El Salvador",
      nums: [`${sv.clpApps}`, `${sv.incubation}`],
      subs: lang === "es" ? ["aplicaciones CLP", "incubación"] : ["CLP apps", "incubation"],
    },
  ];
  root.replaceChildren();
  cols.forEach((col) => {
    const el = document.createElement("div");
    el.className = "triptych-col";
    el.innerHTML = `<h3>${col.title}</h3>
      <div class="triptych-num">${col.nums[0]}</div>
      <p>${col.subs[0]}</p>
      <div class="triptych-num" style="font-size:72px;">${col.nums[1]}</div>
      <p>${col.subs[1]}</p>`;
    root.appendChild(el);
  });
}

function bindSourceStickers(scope = document) {
  scope.querySelectorAll(".source-sticker[data-source]").forEach((btn) => {
    if (btn.dataset.bound) return;
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => openDrawer(btn.dataset.source));
  });
}

function openDrawer(key, refreshOnly = false) {
  const src = DATA.sources[key];
  if (!src) return;
  drawerSourceKey = key;
  const drawer = document.getElementById("source-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  document.getElementById("drawer-title").textContent = lang === "es" ? src.titleEs : src.titleEn;
  document.getElementById("drawer-body").textContent = lang === "es" ? src.bodyEs : src.bodyEn;
  document.getElementById("drawer-url").textContent = DATA.canonicalUrl;
  drawer.setAttribute("aria-hidden", "false");
  drawer.classList.add("is-open");
  backdrop.hidden = false;
  backdrop.classList.add("is-open");
  if (!refreshOnly) {
    drawer.querySelector("[data-i18n]").textContent = t("drawer.close");
  }
}

function closeDrawer() {
  drawerSourceKey = null;
  document.getElementById("source-drawer").classList.remove("is-open");
  document.getElementById("source-drawer").setAttribute("aria-hidden", "true");
  const backdrop = document.getElementById("drawer-backdrop");
  backdrop.classList.remove("is-open");
  backdrop.hidden = true;
}

function buildHudDots() {
  const nav = document.getElementById("hud-dots");
  nav.replaceChildren();
  for (let i = 1; i <= 10; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = String(i).padStart(2, "0");
    b.dataset.poster = String(i);
    b.classList.toggle("is-active", i === currentPoster);
    b.addEventListener("click", () => goPoster(i));
    nav.appendChild(b);
  }
}

function goPoster(n) {
  currentPoster = Math.max(1, Math.min(10, n));
  document.querySelectorAll(".poster").forEach((p) => {
    p.classList.toggle("is-visible", Number(p.dataset.poster) === currentPoster);
  });
  document.querySelectorAll("#hud-dots button").forEach((b) => {
    b.classList.toggle("is-active", Number(b.dataset.poster) === currentPoster);
  });
  const el = document.getElementById(`poster-${String(currentPoster).padStart(2, "0")}`);
  if (el && document.body.classList.contains("mode-reader")) {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  onPosterVisible(currentPoster);
}

function onPosterVisible(n) {
  if (n === 1 && !stillMode) flipRow(document.getElementById("cover-flap-board"));
  if (n === 3 && !stillMode) flipRow(document.getElementById("kpi-flap-board"));
  if (n === 10 && !stillMode) flipRow(document.getElementById("next-flap-board"));
}

function setMode(mode) {
  document.body.classList.toggle("mode-room", mode === "room");
  document.body.classList.toggle("mode-reader", mode === "reader");
  if (mode === "room") goPoster(currentPoster);
}

function scaleStage() {
  if (!document.body.classList.contains("mode-room")) {
    document.getElementById("stage-scaler").style.transform = "";
    return;
  }
  const hud = 56;
  const pad = 12;
  const w = 1920;
  const h = 1080;
  const availW = window.innerWidth - pad * 2;
  const availH = window.innerHeight - hud - pad * 2;
  const scale = Math.min(availW / w, availH / h, 1);
  document.getElementById("stage-scaler").style.transform = `scale(${scale})`;
}

async function init() {
  if (printMode) document.body.classList.add("print-all");
  if (stillMode) document.body.classList.add("still-mode");

  const res = await fetch("data/kpis.json");
  DATA = await res.json();
  zineOrder = DATA.hubs.map((h) => h.id);

  document.getElementById("stat-incubation").textContent = DATA.programs2026.incubation;
  document.getElementById("stat-clp").textContent = DATA.programs2026.clpApps;
  document.getElementById("capital-exact").textContent = DATA.capital.totalExact;

  renderCoverFlaps();
  renderKpiBoard();
  renderNextFlaps();
  renderCapitalBars();
  renderZineTabs();
  renderZineCards();
  renderTriptych();
  buildHudDots();
  applyI18n();
  bindSourceStickers();

  if (forceRoom) setMode("room");
  else if (printMode) setMode("reader");
  goPoster(1);
  scaleStage();

  if (stillMode) {
    document.querySelectorAll(".flap-inner").forEach((inner) => settleFlap(inner, inner.dataset.target));
  } else {
    await flipRow(document.getElementById("cover-flap-board"));
  }

  document.getElementById("btn-flip-cover").addEventListener("click", () => flipRow(document.getElementById("cover-flap-board")));
  document.getElementById("btn-reflip").addEventListener("click", () => flipRow(document.getElementById("kpi-flap-board")));
  document.getElementById("btn-flip-next").addEventListener("click", () => flipRow(document.getElementById("next-flap-board")));
  document.getElementById("btn-shuffle").addEventListener("click", shuffleZine);
  document.getElementById("btn-prev").addEventListener("click", () => goPoster(currentPoster - 1));
  document.getElementById("btn-next").addEventListener("click", () => goPoster(currentPoster + 1));
  document.getElementById("btn-room").addEventListener("click", () => {
    setMode("room");
    scaleStage();
  });
  document.getElementById("btn-reader").addEventListener("click", () => {
    setMode("reader");
    document.getElementById("stage-scaler").style.transform = "";
  });
  document.getElementById("drawer-close").addEventListener("click", closeDrawer);
  document.getElementById("drawer-backdrop").addEventListener("click", closeDrawer);

  document.querySelectorAll(".lang-toggle button").forEach((btn) => {
    btn.addEventListener("click", () => {
      lang = btn.dataset.lang;
      applyI18n();
      renderCoverFlaps();
      renderNextFlaps();
      if (stillMode) {
        document.querySelectorAll(".flap-inner").forEach((inner) => settleFlap(inner, inner.dataset.target));
      }
    });
  });

  window.addEventListener("resize", scaleStage);
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goPoster(currentPoster + 1);
    if (e.key === "ArrowLeft") goPoster(currentPoster - 1);
  });
}

if (typeof window !== "undefined") {
  window.goPoster = goPoster;
}

init().catch((err) => console.error(err));