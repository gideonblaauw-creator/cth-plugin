/**
 * Direction 6 — Living Topographic Botanical Atlas
 * Data: data/kpis.json (sourced from rein-yir-2026)
 */
const SOURCE_URL = "https://decks.cleantechhub.net/rein-yir-2026/";
const STAGE_W = 1920;
const STAGE_H = 1080;
const STOP_COUNT = 10;

const params = new URLSearchParams(location.search);
const isStill = params.has("still");
const isPrint = params.has("print");
const isRoomParam = params.has("rm");
const forceReader = params.has("reader");

let DATA;
let lang = localStorage.getItem("atlas-lang") || "en";
let stopIndex = 0;
let mode = forceReader ? "reader" : "room";
let activeHubId = null;
let drawerTopicKey = null;
let freeCam = { x: 0, y: 0, scale: 1 };
let dragState = null;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

const mapCamera = $("#map-camera");
const stage = $("#stage");
const stopPanels = $("#stop-panels");
const fieldDossier = $("#field-dossier");
const navRail = $("#nav-rail");

/** Web-Mercator-ish pixel coords for camera (viewBox = stage px). */
function geoToPixel(lat, lon) {
  const minLon = -120;
  const maxLon = -35;
  const minLat = -18;
  const maxLat = 26;
  const x = ((lon - minLon) / (maxLon - minLon)) * STAGE_W;
  const y = ((maxLat - lat) / (maxLat - minLat)) * STAGE_H;
  return { x, y };
}

const CAMERA_STOPS = [
  { scale: 1, center: geoToPixel(5, -82) },
  { scale: 1.05, center: geoToPixel(6, -84) },
  { scale: 1.1, center: geoToPixel(2, -80) },
  { scale: 1.15, center: geoToPixel(-2, -78) },
  { scale: 1.12, center: geoToPixel(4, -83) },
  { scale: 1.35, center: geoToPixel(4, -83) },
  { scale: 2.8, center: geoToPixel(4.711, -74.0721) },
  { scale: 2.6, center: geoToPixel(-12.0464, -77.0428) },
  { scale: 2.2, center: geoToPixel(10, -88) },
  { scale: 0.92, center: geoToPixel(8, -90) },
];

function copy() {
  return DATA.copy[lang];
}

function hubCountry(hub) {
  return hub.country[lang];
}

function applyMapTransform(cx, cy, scale, animate = true) {
  const tx = STAGE_W / 2 - cx * scale;
  const ty = STAGE_H / 2 - cy * scale;
  if (!animate || isStill || isPrint) {
    mapCamera.style.transition = "none";
  } else {
    mapCamera.style.transition = "";
  }
  mapCamera.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  mapCamera.dataset.tx = String(tx);
  mapCamera.dataset.ty = String(ty);
  mapCamera.dataset.scale = String(scale);
  mapCamera.dataset.cx = String(cx);
  mapCamera.dataset.cy = String(cy);
}

function flyToGeo(lat, lon, scale, animate = true) {
  const { x, y } = geoToPixel(lat, lon);
  applyMapTransform(x, y, scale, animate);
}

function flyToStop(idx) {
  const cam = CAMERA_STOPS[idx];
  if (idx === 5) {
    applyMapTransform(cam.center.x, cam.center.y, cam.scale, !isStill);
    freeCam = { x: cam.center.x, y: cam.center.y, scale: cam.scale };
  } else {
    applyMapTransform(cam.center.x, cam.center.y, cam.scale, !isStill);
    activeHubId = null;
    fieldDossier.classList.remove("visible");
  }
  stage.classList.toggle("stop-10", idx === 9);
  document.body.dataset.stop = String(idx);
}

function buildHubPins() {
  const g = $("#hub-pins");
  g.innerHTML = "";
  DATA.hubs.forEach((hub) => {
    const { x, y } = geoToPixel(hub.lat, hub.lon);
    const pin = document.createElementNS("http://www.w3.org/2000/svg", "g");
    pin.setAttribute("class", "hub-pin");
    pin.setAttribute("data-hub-id", hub.id);
    pin.setAttribute("tabindex", "0");
    pin.setAttribute("role", "button");
    pin.setAttribute("transform", `translate(${x}, ${y})`);
    const pinLabels = {
      "el-salvador": "EL",
      guatemala: "GU",
      "costa-rica": "CR",
      colombia: "CO",
      peru: "PE",
    };
    pin.innerHTML = `
      <circle class="pin-glow" r="16"/>
      <circle class="pin-core" r="8"/>
      <text y="24" text-anchor="middle">${pinLabels[hub.id] || "??"}</text>
    `;
    pin.addEventListener("click", (e) => {
      e.stopPropagation();
      selectHub(hub.id, true);
    });
    pin.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectHub(hub.id, true);
      }
    });
    g.appendChild(pin);
  });
}

function selectHub(hubId, userClick = false) {
  const hub = DATA.hubs.find((h) => h.id === hubId);
  if (!hub) return;
  activeHubId = hubId;
  $$(".hub-pin").forEach((p) => p.classList.toggle("active", p.dataset.hubId === hubId));
  if (userClick || stopIndex === 5) {
    flyToGeo(hub.lat, hub.lon, Math.max(2.4, parseFloat(mapCamera.dataset.scale) || 2.4));
  }
  const c = copy();
  const s6 = c.stops[5];
  $("#dossier-title").textContent = hubCountry(hub);
  $("#dossier-coords").textContent = `${hub.latDisplay} · ${hub.lonDisplay}`;
  $("#dossier-line-1").textContent = `${hub.incubation2026} ${s6.dossierIncubation}`;
  $("#dossier-line-2").textContent = `${hub.clp2026} ${s6.dossierClp}`;
  const hl = hub.highlight ? hub.highlight[lang] : "";
  $("#dossier-highlight").textContent = hl;
  $("#dossier-highlight").style.display = hl ? "block" : "none";
  fieldDossier.classList.add("visible");
  const resetBtn = $("#btn-reset-map");
  resetBtn.hidden = stopIndex !== 5;
}

function resetInteractiveMap() {
  activeHubId = null;
  $$(".hub-pin").forEach((p) => p.classList.remove("active"));
  fieldDossier.classList.remove("visible");
  flyToStop(5);
}

function renderPanels() {
  const c = copy();
  const lines = DATA.capitalDeals.lines;
  const maxAmt = lines[0].amount;
  stopPanels.innerHTML = c.stops
    .map((stop, i) => {
      let inner = "";
      if (i === 0) {
        inner = `<p class="lead">${stop.lead}</p><div class="cover-kpi">${stop.coverKpi}
          <button type="button" class="coord-badge source-badge" data-evidence="capital">ⓘ ${c.sourceBadge}</button></div>`;
      } else if (i === 1) {
        inner = `<p class="lead">${stop.lead}</p><p>${stop.body}</p><ul>${stop.bullets.map((b) => `<li>${b}</li>`).join("")}</ul>
          <button type="button" class="coord-badge source-badge" data-evidence="participants">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 2) {
        inner = `<p class="lead">${stop.lead}</p><div class="kpi-grid">${stop.kpis
          .map(
            (k) => `<article class="kpi-card"><div class="kpi-value"${k.nowrap ? ' style="white-space:nowrap"' : ""}>${k.value}</div><div class="kpi-label">${k.label}</div></article>`
          )
          .join("")}</div>
          <button type="button" class="coord-badge source-badge" data-evidence="greenJobs">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 3) {
        inner = `<p class="lead">${stop.lead}</p><div class="capital-chart">${lines
          .map((row) => {
            const pct = (row.amount / maxAmt) * 100;
            const lbl = row.label[lang] || row.label.en;
            const disp = row.display[lang] || row.display.en;
            return `<div class="cap-chart-row"><span>${lbl}</span><div class="cap-bar-wrap"><div class="cap-bar" style="width:${pct}%"></div></div><span class="cap-amt">${disp}</span></div>`;
          })
          .join("")}</div><p class="lead" style="font-size:20px;margin-top:12px">${stop.chartCaption}</p>
          <button type="button" class="coord-badge source-badge" data-evidence="capital">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 4) {
        const inc = DATA.cohort2026.incubationTotal;
        const clp = DATA.cohort2026.clpApplicationsTotal;
        inner = `<p class="lead">${stop.lead}</p><div class="cohort-dual">
          <motion><motion class="cohort-big">${inc}</motion><p>${stop.incubationLabel}</p></motion>
          <motion><motion class="cohort-big">${clp}</motion><p>${stop.clpLabel}</p></motion>
        </motion>
        <button type="button" class="coord-badge source-badge" data-evidence="cohort2026">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 5) {
        inner = `<p class="lead">${stop.lead}</p><p id="free-flight-hint">${stop.dossierEmpty}</p>
          <button type="button" class="coord-badge source-badge" data-evidence="cohort2026">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 7) {
        inner = `<p class="coord-badge" style="cursor:default">${stop.coord}</p><p class="lead">${stop.lead}</p>
          <motion class="hub-stat-grid"><motion class="hub-stat"><motion class="num">${stop.statPrimary}</motion><p>${stop.statPrimaryLabel}</p></motion>
          <motion class="hub-stat"><motion class="num">${stop.statSecondary}</motion><p>${stop.statSecondaryLabel}</p></motion></motion>
          <button type="button" class="coord-badge source-badge" data-evidence="cohort2026">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 8) {
        const incLabel = lang === "es" ? "incubación 2026" : "incubation 2026";
        const clpLabel = lang === "es" ? "postulaciones CLP 2026" : "CLP 2026 applications";
        const hubHdr = lang === "es" ? "Hub" : "Hub";
        const rows = ["costa-rica", "guatemala", "el-salvador"]
          .map((id) => DATA.hubs.find((h) => h.id === id))
          .map(
            (h) =>
              `<tr><th>${hubCountry(h)}</th><td>${h.clp2026}</td><td>${h.incubation2026}</td></tr>`
          )
          .join("");
        inner = `<p class="lead">${stop.lead}</p><p>${stop.hubsLine}</p>
          <table class="meso-table"><thead><tr><th>${hubHdr}</th><th>${clpLabel}</th><th>${incLabel}</th></tr></thead><tbody>${rows}</tbody></table>
          <button type="button" class="coord-badge source-badge" data-evidence="cohort2026">ⓘ ${c.sourceBadge}</button>`;
      } else if (i === 9) {
        inner = `<p class="lead">${stop.lead}</p><p class="coord-badge" style="cursor:default">${stop.vectors}</p>
          <motion class="cover-kpi" style="font-size:72px">${DATA.horizon2027.support}</motion>
          <button type="button" class="coord-badge source-badge" data-evidence="horizon2027">ⓘ ${c.sourceBadge}</button>`;
      } else {
        inner = `<p class="coord-badge" style="cursor:default">${stop.coord}</p><p class="lead">${stop.lead}</p>
          <motion class="hub-stat-grid"><motion class="hub-stat"><motion class="num">${stop.statPrimary}</motion><p>${stop.statPrimaryLabel}</p></motion>
          <motion class="hub-stat"><motion class="num">${stop.statSecondary}</motion><p>${stop.statSecondaryLabel}</p></motion></motion>
          <button type="button" class="coord-badge source-badge" data-evidence="cohort2026">ⓘ ${c.sourceBadge}</button>`;
      }
      return `<article class="stop-panel" data-stop-idx="${i}" id="stop-panel-${i}"><h1>${stop.title}</h1>${inner}</article>`;
    })
    .join("");
  stopPanels.innerHTML = stopPanels.innerHTML.replace(/<motion>/g, "<div>").replace(/<\/motion>/g, "</div>");
  $$(".source-badge", stopPanels).forEach((btn) => {
    btn.addEventListener("click", () => openDrawer(btn.dataset.evidence));
  });
}

function openDrawer(topicKey) {
  drawerTopicKey = topicKey;
  const c = copy();
  $("#drawer-heading").textContent = c.drawerTitle;
  $("#drawer-close").textContent = c.drawerClose;
  $("#drawer-source-label").textContent = c.drawerSource;
  $("#drawer-topic").textContent = c.evidence[topicKey] || "";
  $("#source-drawer").classList.add("open");
  $("#source-drawer").setAttribute("aria-hidden", "false");
  $("#drawer-scrim").classList.add("visible");
  $("#drawer-scrim").hidden = false;
}

function closeDrawer() {
  $("#source-drawer").classList.remove("open");
  $("#source-drawer").setAttribute("aria-hidden", "true");
  $("#drawer-scrim").classList.remove("visible");
  $("#drawer-scrim").hidden = true;
  drawerTopicKey = null;
}

function refreshDrawerIfOpen() {
  if (drawerTopicKey) openDrawer(drawerTopicKey);
}

function setStop(idx) {
  stopIndex = Math.max(0, Math.min(STOP_COUNT - 1, idx));
  $$(".stop-panel").forEach((p, i) => p.classList.toggle("active", i === stopIndex));
  $$(".nav-dot").forEach((d, i) => d.classList.toggle("active", i === stopIndex));
  const stopCopy = copy().stops[stopIndex];
  $("#hud-stop-label").textContent = stopCopy.label;
  $("#btn-reset-map").hidden = stopIndex !== 5;
  if (stopIndex !== 5) fieldDossier.classList.remove("visible");
  flyToStop(stopIndex);
  if (stopIndex === 6) selectHub("colombia", false);
  if (stopIndex === 7) selectHub("peru", false);
}

function applyLang() {
  document.documentElement.lang = lang;
  document.body.dataset.lang = lang;
  const c = copy();
  $("#hud-title").textContent = c.deckTitle;
  $("#hud-subtitle").textContent = c.deckSubtitle;
  $("#btn-lang").textContent = c.langToggle;
  $("#btn-prev").textContent = c.prev;
  $("#btn-next").textContent = c.next;
  $("#btn-reset-map").textContent = c.resetMap;
  $("#compass-n").textContent = c.compassN;
  renderPanels();
  refreshDrawerIfOpen();
  setStop(stopIndex);
  if (activeHubId) selectHub(activeHubId, false);
}

function applyMode() {
  document.body.dataset.mode = mode;
  document.body.classList.toggle("reader-mode", mode === "reader");
  $("#btn-mode").textContent = mode === "room" ? copy().modeReader : copy().modeRoom;
  $("#btn-mode").setAttribute("aria-pressed", mode === "room" ? "true" : "false");
  fitStage();
}

function fitStage() {
  if (mode === "reader" || isPrint) return;
  const fit = $("#viewport-fit");
  const sw = fit.clientWidth;
  const sh = fit.clientHeight;
  const scale = Math.min(sw / STAGE_W, sh / STAGE_H);
  stage.style.transform = `scale(${scale})`;
}

function initNavRail() {
  navRail.innerHTML = "";
  for (let i = 0; i < STOP_COUNT; i++) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "nav-dot";
    b.setAttribute("aria-label", `${copy().hudStop} ${i + 1}`);
    b.addEventListener("click", () => setStop(i));
    navRail.appendChild(b);
  }
}

function initFreeFlight() {
  const svg = $("#topo-svg");
  svg.addEventListener(
    "wheel",
    (e) => {
      if (stopIndex !== 5) return;
      e.preventDefault();
      const scale = Math.min(4.5, Math.max(0.8, (parseFloat(mapCamera.dataset.scale) || 1) * (e.deltaY < 0 ? 1.08 : 0.92)));
      const cx = parseFloat(mapCamera.dataset.cx || CAMERA_STOPS[5].center.x);
      const cy = parseFloat(mapCamera.dataset.cy || CAMERA_STOPS[5].center.y);
      applyMapTransform(cx, cy, scale, false);
      mapCamera.dataset.cx = String(cx);
      mapCamera.dataset.cy = String(cy);
    },
    { passive: false }
  );
  svg.addEventListener("pointerdown", (e) => {
    if (stopIndex !== 5) return;
    dragState = { x: e.clientX, y: e.clientY, tx: parseFloat(mapCamera.dataset.tx), ty: parseFloat(mapCamera.dataset.ty) };
    svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener("pointermove", (e) => {
    if (!dragState) return;
    const dx = e.clientX - dragState.x;
    const dy = e.clientY - dragState.y;
    const tx = dragState.tx + dx;
    const ty = dragState.ty + dy;
    mapCamera.style.transition = "none";
    const scale = parseFloat(mapCamera.dataset.scale) || 1;
    mapCamera.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
    mapCamera.dataset.tx = String(tx);
    mapCamera.dataset.ty = String(ty);
  });
  svg.addEventListener("pointerup", () => {
    dragState = null;
  });
}

function initUrlModes() {
  if (isStill) document.body.classList.add("still-mode");
  if (isPrint) {
    document.body.classList.add("print-mode");
    mode = "reader";
  }
  if (isRoomParam && !forceReader) mode = "room";
}

async function boot() {
  initUrlModes();
  const res = await fetch("data/kpis.json");
  if (!res.ok) throw new Error("kpis.json failed to load");
  DATA = await res.json();
  buildHubPins();
  initNavRail();
  initFreeFlight();

  $("#btn-lang").addEventListener("click", () => {
    lang = lang === "en" ? "es" : "en";
    localStorage.setItem("atlas-lang", lang);
    applyLang();
  });
  $("#btn-prev").addEventListener("click", () => setStop(stopIndex - 1));
  $("#btn-next").addEventListener("click", () => setStop(stopIndex + 1));
  $("#btn-mode").addEventListener("click", () => {
    mode = mode === "room" ? "reader" : "room";
    applyMode();
  });
  $("#btn-reset-map").addEventListener("click", resetInteractiveMap);
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#drawer-scrim").addEventListener("click", closeDrawer);
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "PageDown") setStop(stopIndex + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") setStop(stopIndex - 1);
    if (e.key === "Escape") closeDrawer();
  });
  window.addEventListener("resize", fitStage);

  applyLang();
  applyMode();
  window.__ATLAS__ = {
    getStop: () => stopIndex,
    setStop,
    selectHub,
    getLang: () => lang,
    setLang: (l) => {
      lang = l;
      applyLang();
    },
    getMapTransform: () => mapCamera.style.transform,
    DATA,
  };
}

boot().catch((err) => {
  console.error(err);
  document.body.innerHTML = `<pre style="color:#fff;padding:2rem">Atlas failed to load: ${err.message}</pre>`;
});