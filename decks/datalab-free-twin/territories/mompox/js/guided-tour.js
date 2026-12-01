/** Recorrido guiado — 6 pasos (teclado, móvil, capas). */

const MOMPOX_CENTER = { lat: 9.241486, lng: -74.425155 };
const GBIF_CENTER = { lat: 9.238, lng: -74.405 };

const TOUR_STEPS = [
  {
    title: "El gancho",
    body:
      "Mompox, patrimonio sobre el Magdalena. Ya vivió «Mompox Ciudad Inteligente» (Fase I: 6 puntos inteligentes, 14 zonas Wi‑Fi, 20 CCTV, 4 estaciones ambientales, 1 centro de control, 12 nodos rurales, 4.356 hogares rurales, IoT sobre FIWARE). Falta una imagen compartida de qué le hace el río al pueblo.",
    focus: "#card-dossier",
    focusScope: "aside",
    layers: { "limite-municipal": true, "unesco-742": true },
    mapView: { lat: MOMPOX_CENTER.lat, lng: MOMPOX_CENTER.lng, zoom: 14 },
  },
  {
    title: "El gemelo hoy",
    body:
      "Edificios, vías, agua (JRC), proxy de inundación, relieve y vista 3D — datos abiertos; construido en días, sin sensores nuevos. La capa GBIF muestra biodiversidad reportada (aves, mayormente).",
    focus: "#map-wrap",
    focusScope: "map",
    layers: { "huellas-vida": true, "gbif-biodiversidad": true, "surface-water": false, "flood-hazard": false },
    mapView: { lat: GBIF_CENTER.lat, lng: GBIF_CENTER.lng, zoom: 12.8 },
  },
  {
    title: "La pregunta",
    body:
      "¿Qué barrios, vías y manzanas patrimoniales se inundan primero, y qué pasa con turismo, movilidad y servicios? Usamos el proxy JRC de inundación junto a huellas y calles OSM — sin conteos automáticos en este piloto.",
    focus: "#panel-agua-riesgo",
    focusScope: "aside",
    layers: { "flood-hazard": true, "huellas-vida": true, "osm-overpass": true, "unesco-742": true },
    mapView: { lat: MOMPOX_CENTER.lat, lng: MOMPOX_CENTER.lng, zoom: 16 },
  },
  {
    title: "Capa Cliente",
    body:
      "Conectar las 4 estaciones ambientales y la plataforma FIWARE de Fase I, más datos de socios (servicios públicos, patrimonio). Panel ilustrativo — no valores en vivo.",
    focus: "#card-cliente",
    focusScope: "aside",
    layers: { "mompox-inteligente-ejemplo": true },
    mapView: { lat: MOMPOX_CENTER.lat, lng: MOMPOX_CENTER.lng, zoom: 14.5 },
  },
  {
    title: "Capa Innovación",
    body:
      "Startups y universidades prueban soluciones sobre el gemelo (alerta temprana, defensas basadas en naturaleza, drenaje compatible con patrimonio) antes de construir.",
    focus: "#card-innovacion",
    focusScope: "aside",
    layers: {},
    mapView: { lat: MOMPOX_CENTER.lat, lng: MOMPOX_CENTER.lng, zoom: 14 },
  },
  {
    title: "La invitación",
    body:
      "Alcaldía, gobernación, MinTIC (Fase II: gobernanza de datos) y un financiador. Próximo paso de 90 días con responsable designado.",
    focus: "#card-invitacion",
    focusScope: "aside",
    layers: { "limite-municipal": true, "unesco-742": true, "mompox-inteligente-ejemplo": false },
    mapView: { lat: MOMPOX_CENTER.lat + 0.008, lng: MOMPOX_CENTER.lng - 0.02, zoom: 14 },
  },
];

function setLayer(id, on) {
  const cb = document.querySelector(`[data-layer="${id}"]`);
  if (!cb || cb.disabled) return;
  const want = !!on;
  if (cb.checked !== want) {
    cb.checked = want;
    cb.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

function applyLayers(spec) {
  for (const [id, on] of Object.entries(spec)) setLayer(id, on);
}

function clearHighlights() {
  document.querySelectorAll(".tour-focus-ring").forEach((el) => el.classList.remove("tour-focus-ring"));
}

function focusElement(step) {
  clearHighlights();
  const el = document.querySelector(step.focus);
  if (!el) return;
  el.classList.add("tour-focus-ring");
  const layout = document.querySelector(".layout");
  const side = document.querySelector(".side");
  if (step.focusScope === "aside" && side) {
    layout?.classList.add("tour-on-step-aside");
    side.scrollTop = Math.max(0, el.offsetTop - side.offsetTop - 12);
    el.scrollIntoView({ behavior: "smooth", block: "nearest" });
  } else {
    layout?.classList.remove("tour-on-step-aside");
    const mapWrap = document.getElementById("map-wrap");
    mapWrap?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}

function applyMapView(lab, mapView) {
  if (!lab?.map || !mapView) return;
  const { lat, lng, zoom } = mapView;
  lab.map.setView([lat, lng], zoom, { animate: false });
}

export function applyTourStepState(index, { layersOnly = false } = {}) {
  const step = TOUR_STEPS[index];
  if (!step) return;
  applyLayers(step.layers || {});
  const lab = window.__MOMPOX_LIVING_LAB__;
  applyMapView(lab, step.mapView);
  if (layersOnly) {
    clearHighlights();
    document.querySelector(".layout")?.classList.remove("tour-on-step-aside");
    if (step.focusScope === "map" || step.focus === "#map-wrap") {
      document.getElementById("map-wrap")?.scrollIntoView({ block: "center", behavior: "instant" });
    } else {
      const side = document.getElementById("side-panel");
      const el = document.querySelector(step.focus);
      if (side && el) side.scrollTop = Math.max(0, el.offsetTop - side.offsetTop - 8);
    }
    return;
  }
  focusElement(step);
}

export function mountGuidedTour() {
  const root = document.getElementById("guided-tour");
  const headerCard = document.getElementById("hero-title-card");
  const btnOpen = document.getElementById("btn-recorrido");
  if (!root || !btnOpen) return;

  let stepIndex = 0;
  let open = false;

  const els = {
    title: root.querySelector("[data-tour-title]"),
    body: root.querySelector("[data-tour-body]"),
    counter: root.querySelector("[data-tour-counter]"),
    prev: root.querySelector("[data-tour-prev]"),
    next: root.querySelector("[data-tour-next]"),
  };

  function renderStep() {
    const step = TOUR_STEPS[stepIndex];
    els.title.textContent = step.title;
    els.body.textContent = step.body;
    els.counter.textContent = `${stepIndex + 1} / ${TOUR_STEPS.length}`;
    els.prev.disabled = stepIndex === 0;
    els.next.textContent = stepIndex === TOUR_STEPS.length - 1 ? "Finalizar" : "Siguiente";

    applyLayers(step.layers || {});
    focusElement(step);
    applyMapView(window.__MOMPOX_LIVING_LAB__, step.mapView);

    root.dataset.tourStep = String(stepIndex + 1);
    document.body.classList.add("tour-step-active");
    headerCard?.classList.add("tour-open");
  }

  function openTour(start = 0) {
    open = true;
    stepIndex = start;
    root.hidden = false;
    root.setAttribute("aria-hidden", "false");
    btnOpen.setAttribute("aria-expanded", "true");
    headerCard?.classList.add("tour-open");
    renderStep();
    root.scrollIntoView({ block: "nearest", behavior: "smooth" });
    els.next.focus();
  }

  function closeTour() {
    open = false;
    root.hidden = true;
    root.setAttribute("aria-hidden", "true");
    btnOpen.setAttribute("aria-expanded", "false");
    clearHighlights();
    document.body.classList.remove("tour-step-active");
    document.querySelector(".layout")?.classList.remove("tour-on-step-aside");
    headerCard?.classList.remove("tour-open");
    btnOpen.focus();
  }

  btnOpen.addEventListener("click", () => openTour(0));
  root.querySelectorAll("[data-tour-close]").forEach((btn) => btn.addEventListener("click", closeTour));

  els.prev.addEventListener("click", () => {
    if (stepIndex > 0) {
      stepIndex -= 1;
      renderStep();
    }
  });

  els.next.addEventListener("click", () => {
    if (stepIndex < TOUR_STEPS.length - 1) {
      stepIndex += 1;
      renderStep();
    } else closeTour();
  });

  document.addEventListener("keydown", (e) => {
    if (!open) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeTour();
    } else if (e.key === "ArrowRight" && !e.shiftKey) {
      e.preventDefault();
      els.next.click();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      els.prev.click();
    }
  });

  window.__MOMPOX_TOUR__ = {
    open: openTour,
    close: closeTour,
    goTo(n) {
      if (n >= 1 && n <= TOUR_STEPS.length) openTour(n - 1);
    },
    applyCleanStep(n) {
      if (n >= 1 && n <= TOUR_STEPS.length) {
        closeTour();
        applyTourStepState(n - 1, { layersOnly: true });
      }
    },
    steps: TOUR_STEPS.length,
  };
}