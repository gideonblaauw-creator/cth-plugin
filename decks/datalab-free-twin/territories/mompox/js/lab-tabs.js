/** Living Lab Mompox — vista mapa vs simulación 3D (#simulacion). */
const TWIN_BASE = "gemelo-3d/";

function viewFromHash() {
  const raw = (location.hash || "#mapa").replace(/^#/, "").toLowerCase();
  if (raw === "simulacion" || raw.startsWith("simulacion")) return "simulacion";
  return "mapa";
}

function twinIframeSrc(floodLevel) {
  const q = new URLSearchParams({
    embed: "1",
    view: "flood-inland",
    flood: String(floodLevel),
  });
  return `${TWIN_BASE}?${q.toString()}`;
}

export function mountLabViews() {
  const tabMapa = document.getElementById("tab-mapa");
  const tabSim = document.getElementById("tab-simulacion");
  const layoutMapa = document.getElementById("layout-mapa");
  const simStage = document.getElementById("sim-stage");
  const iframe = document.getElementById("twin-embed");
  if (!tabMapa || !tabSim || !layoutMapa || !simStage || !iframe) return;

  const floodFromQuery = () => {
    const f = new URLSearchParams(location.search).get("flood");
    if (f === null || f === "") return 0;
    const n = Number(f);
    return Number.isFinite(n) ? Math.min(3, Math.max(0, n)) : 0;
  };

  let lastTwinSrc = "";

  function setTabs(view) {
    const isSim = view === "simulacion";
    tabMapa.classList.toggle("is-active", !isSim);
    tabSim.classList.toggle("is-active", isSim);
    tabMapa.setAttribute("aria-selected", String(!isSim));
    tabSim.setAttribute("aria-selected", String(isSim));
    tabMapa.setAttribute("aria-current", isSim ? "false" : "page");
    tabSim.setAttribute("aria-current", isSim ? "page" : "false");
  }

  function applyView(view) {
    const isSim = view === "simulacion";
    document.body.classList.toggle("lab-view-simulacion", isSim);
    document.body.classList.toggle("lab-view-mapa", !isSim);
    document.documentElement.classList.toggle("lab-boot-simulacion", isSim);
    layoutMapa.hidden = isSim;
    simStage.classList.toggle("is-active", isSim);
    simStage.setAttribute("aria-hidden", String(!isSim));
    setTabs(view);

    if (isSim) {
      const src = twinIframeSrc(floodFromQuery());
      if (src !== lastTwinSrc) {
        iframe.src = new URL(src, document.baseURI).href;
        lastTwinSrc = src;
      }
    } else {
      const lab = window.__MOMPOX_LIVING_LAB__;
      if (lab?.map) {
        requestAnimationFrame(() => {
          lab.map.invalidateSize();
        });
      }
    }
  }

  function onNavigate() {
    applyView(viewFromHash());
  }

  tabMapa.addEventListener("click", (e) => {
    if (viewFromHash() !== "mapa") return;
    e.preventDefault();
  });
  tabSim.addEventListener("click", (e) => {
    if (viewFromHash() !== "simulacion") return;
    e.preventDefault();
  });

  window.addEventListener("hashchange", onNavigate);
  window.addEventListener("popstate", onNavigate);
  onNavigate();

  window.__MOMPOX_LAB_VIEW = { applyView, viewFromHash, twinIframeSrc };
}