import { loadTerritoryConfig, applyTerritoryToDocument } from "../../../shared/js/territory-config.js";
import { mountCaptureLayer } from "../../../shared/js/capture-layer.js";

const PMTILES_URL =
  "https://data.source.coop/vida/google-microsoft-open-buildings/pmtiles/by_country/country_iso=COL/COL.pmtiles";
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

const osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "© OpenStreetMap",
}).addTo(map);

const jrc = L.tileLayer(JRC, { maxZoom: 13, opacity: 0.35 });
jrc.addTo(map);

const bboxRect = L.rectangle(
  [
    [s, w],
    [n, e],
  ],
  { color: "#2d6a4f", weight: 2, fillOpacity: 0.04, dashArray: "6 4" }
).addTo(map);
bboxRect.bindTooltip(cfg.name, { permanent: false });

L.marker([cfg.centre.lat, cfg.centre.lng])
  .addTo(map)
  .bindPopup(`<strong>${cfg.name}</strong><br/>Centro configurado del gemelo departamental.`);

const panel = document.getElementById("layer-panel");
function addToggle(label, layer, defaultOn = true) {
  const id = "ly-" + Math.random().toString(36).slice(2, 8);
  const row = document.createElement("label");
  row.className = "layer-row";
  row.innerHTML = `<input type="checkbox" id="${id}" ${defaultOn ? "checked" : ""}/> ${label}`;
  panel.appendChild(row);
  row.querySelector("input").addEventListener("change", (ev) => {
    if (ev.target.checked) layer.addTo(map);
    else map.removeLayer(layer);
  });
}

addToggle("OpenStreetMap", osm, true);
addToggle("JRC agua superficial (IDEAM/Copernicus proxy)", jrc, true);
addToggle("Perímetro departamental (bbox config)", bboxRect, true);

document.getElementById("flood-scenario").addEventListener("input", (ev) => {
  const lv = Number(ev.target.value);
  jrc.setOpacity(0.25 + lv * 0.22);
});

window.__BOLIVAR_TWIN__ = { map, cfg };