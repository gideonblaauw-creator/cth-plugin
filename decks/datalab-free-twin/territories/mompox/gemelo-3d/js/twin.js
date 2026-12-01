import { initMompoxMap } from "./site-map.js";

function fetchRiver() {
  const elS = document.getElementById("river-station");
  const elV = document.getElementById("river-value");
  const elT = document.getElementById("river-ts");
  if (elS) elS.textContent = "pendiente (IDEAM)";
  fetch("api/river-nearest")
    .then((r) => r.json())
    .then((data) => {
      if (data.estacion_hidrologica && elS) {
        elS.textContent = data.estacion_hidrologica;
      }
      if (data.estado === "ok" && data.valor != null) {
        elV.textContent = `${Number(data.valor).toLocaleString("es-CO", { maximumFractionDigits: 2 })} ${data.unidad || "m³/s"}`;
        elT.textContent = data.timestamp || "—";
      } else {
        elV.textContent = data.mensaje || "Sin datos recientes";
        elT.textContent = "—";
      }
    })
    .catch(() => {
      elV.textContent = "Sin datos recientes";
    });
}

let ctl = null;

async function init() {
  const container = document.getElementById("mapContainer");
  const params = new URLSearchParams(window.location.search);
  if (params.get("embed") === "1") {
    document.documentElement.classList.add("embed-mode");
  }
  const floodLevel = Number(params.get("flood") || document.body.dataset.floodLevel || 0);
  if (params.get("flood")) {
    document.body.dataset.floodLevel = String(floodLevel);
    const slider = document.getElementById("flood-slider");
    if (slider) slider.value = String(floodLevel);
  }
  ctl = initMompoxMap(container, { floodLevel });
  window.__mompoxMapCtl = ctl;
  window.__mompoxMap = ctl.map;

  const view = params.get("view");
  const jrcOn = floodLevel === 0;

  window.__mompoxCaptureStats = () => {
    const m = window.__mompoxMap;
    if (!m) return { buildings: 0, flood: 0 };
    const c = m.getCanvas();
    const w = c.width;
    const h = c.height;
    const buildings = m.queryRenderedFeatures(
      [
        [0, 0],
        [w, h],
      ],
      { layers: ["buildings"] },
    ).length;
    const bfeats = m.queryRenderedFeatures(
      [
        [0, 0],
        [w, h],
      ],
      { layers: ["buildings"] },
    );
    const floodAffected = bfeats.filter((f) => f.properties?.flood_affected === true).length;
    const flood = m.queryRenderedFeatures(
      [
        [0, 0],
        [w, h],
      ],
      { layers: ["flood-water-fill"] },
    ).length;
    return { buildings, flood, floodAffected };
  };

  ctl.map.once("load", () => {
    if (!jrcOn && ctl.map.getLayer("jrc")) {
      ctl.map.setLayoutProperty("jrc", "visibility", "none");
      const jrcToggle = document.getElementById("toggle-jrc");
      if (jrcToggle) jrcToggle.checked = false;
    }
    if (view === "flood-inland" || view === "flood") {
      if (ctl.map.getLayer("gbif-pt")) ctl.map.setLayoutProperty("gbif-pt", "visibility", "none");
      const gbifToggle = document.getElementById("toggle-gbif");
      if (gbifToggle) gbifToggle.checked = false;
    }
    if (view === "flood-inland" || view === "flood") ctl.flyFloodInland();
    else if (view === "centro") ctl.flyCentro();
    else if (view === "magdalena") ctl.flyMagdalena();
    document.body.dataset.mapReady = "1";
    const markReady = () => {
      window.__mompoxTwinReady = true;
      window.dispatchEvent(new Event("mompox-twin-ready"));
    };
    let gotBuildings = false;
    const onSource = (e) => {
      if (e.sourceId === "buildings" && e.isSourceLoaded) gotBuildings = true;
    };
    ctl.map.on("sourcedata", onSource);
    ctl.map.once("idle", () => {
      setTimeout(() => {
        markReady();
        ctl.map.off("sourcedata", onSource);
        if (params.get("embed") === "1") {
          ctl.map.resize();
        }
      }, gotBuildings ? 2000 : 3500);
    });
    setTimeout(() => {
      markReady();
      if (params.get("embed") === "1") ctl.map.resize();
    }, 14000);
  });

  document.getElementById("btn-vista-magdalena")?.addEventListener("click", () => ctl.flyMagdalena());
  document.getElementById("btn-centro-historico")?.addEventListener("click", () => ctl.flyCentro());
  document.getElementById("btn-rotate")?.addEventListener("click", () => ctl.rotate());
  document.getElementById("flood-slider")?.addEventListener("input", (e) => {
    const lv = Number(e.target.value);
    ctl.setFloodLevel(lv);
    document.body.dataset.floodLevel = String(lv);
    const jrcOn = lv === 0;
    if (ctl.map.getLayer("jrc")) ctl.map.setLayoutProperty("jrc", "visibility", jrcOn ? "visible" : "none");
  });
  document.getElementById("toggle-jrc")?.addEventListener("change", (e) => {
    const vis = e.target.checked ? "visible" : "none";
    if (ctl.map.getLayer("jrc")) ctl.map.setLayoutProperty("jrc", "visibility", vis);
  });
  document.getElementById("toggle-gbif")?.addEventListener("change", (e) => {
    const vis = e.target.checked ? "visible" : "none";
    if (ctl.map.getLayer("gbif-pt")) ctl.map.setLayoutProperty("gbif-pt", "visibility", vis);
  });

  fetchRiver();
}

init().catch((err) => {
  console.error(err);
  window.__mompoxTwinError = String(err);
});