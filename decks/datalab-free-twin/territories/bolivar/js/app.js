import { loadTerritoryConfig, applyTerritoryToDocument } from "../../../shared/js/territory-config.js";
import { mountCaptureLayer } from "../../../shared/js/capture-layer.js";
import { attachBasemapWithFallback, signalMapReady } from "../../../shared/js/map-basemap.js";
import { renderOpenLayersPanel } from "../../../shared/js/layer-catalog-ui.js";

const JRC = "https://storage.googleapis.com/global-surface-water/tiles2021/seasonality/{z}/{x}/{y}.png";

const cfg = await loadTerritoryConfig("./territory.json");
applyTerritoryToDocument(cfg);
mountCaptureLayer(cfg);

const map = L.map("map", { zoomControl: true });
const [s, w, n, e] = cfg.bbox;
map.fitBounds([
  [s, w],
  [n, e],
]);

const osm = attachBasemapWithFallback(map);

const jrc = L.tileLayer(JRC, { maxZoom: 13, opacity: 0.35 });
jrc.addTo(map);

const bboxRect = L.rectangle(
  [
    [s, w],
    [n, e],
  ],
  { color: "#2d6a4f", weight: 2, fillOpacity: 0.08, fillColor: "#95d5b2", dashArray: "6 4" }
);
bboxRect.addTo(map);
bboxRect.bindTooltip(cfg.name, { permanent: false });

const centreMarker = L.circleMarker([cfg.centre.lat, cfg.centre.lng], {
  radius: 8,
  fillColor: "#0c498a",
  color: "#fff",
  weight: 2,
  fillOpacity: 0.9,
});
centreMarker.addTo(map);
centreMarker.bindPopup(`<strong>${cfg.name}</strong><br/>Centro configurado del gemelo departamental.`);

renderOpenLayersPanel(document.getElementById("layer-panel"), cfg, {
  osm: { map, layer: osm },
  jrc: { map, layer: jrc },
  bbox: { map, layer: bboxRect },
  centre: { map, layer: centreMarker },
});

document.getElementById("flood-scenario").addEventListener("input", (ev) => {
  const lv = Number(ev.target.value);
  jrc.setOpacity(0.25 + lv * 0.22);
});

signalMapReady(map, "__BOLIVAR_MAP_READY__");
window.__BOLIVAR_TWIN__ = { map, cfg };

map.on("cth:basemap-fallback", () => {
  const note = document.querySelector("#layer-panel .hint");
  if (note) note.textContent += " · mapa base: rejilla offline (tiles CDN bloqueados en este entorno)";
});