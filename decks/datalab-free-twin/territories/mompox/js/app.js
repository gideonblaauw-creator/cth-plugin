import "./territory-boot.js";
import { attachBasemapWithFallback, signalMapReady } from "../../../shared/js/map-basemap.js";
import { buildExampleAssets, EXAMPLE_CHIP } from "./smart-city-examples.js";
import { mountRasterModules } from "./raster-mounts.js";
import { initGbifLayer } from "./gbif-biodiversity.js";
import { mountGuidedTour } from "./guided-tour.js";

const TIER_LABEL = {
  comunidad: "Comunidad",
  cliente: "Cliente",
  innovacion: "Innovación",
};

const PMTILES_URL =
  "https://data.source.coop/vida/google-microsoft-open-buildings/pmtiles/by_country/country_iso=COL/COL.pmtiles";
function territoryMap() {
  const t = window.__TERRITORY__?.map || window.__TERRITORY__ || {};
  const c = window.__TERRITORY__?.centre || { lat: 9.241486, lng: -74.425155 };
  return {
    center: c,
    zoom: t.zoom ?? 14,
    historicZoom: t.historicZoom ?? 16,
  };
}
const BUILDINGS_MIN_Z = 14;

const confidenceFilter = [
  "all",
  ["has", "confidence"],
  [">=", ["to-number", ["get", "confidence"], 0], 0.75],
];

const obStyle = {
  version: 8,
  sources: {
    col_buildings: { type: "vector", url: "pmtiles://" + PMTILES_URL },
  },
  layers: [
    {
      id: "ob-fill",
      type: "fill",
      source: "col_buildings",
      "source-layer": "COL",
      filter: confidenceFilter,
      paint: { "fill-color": "#69B5FA", "fill-opacity": 0.35 },
    },
    {
      id: "ob-line",
      type: "line",
      source: "col_buildings",
      "source-layer": "COL",
      filter: confidenceFilter,
      paint: { "line-color": "#0C498A", "line-width": 1.2, "line-opacity": 0.9 },
    },
  ],
};

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}

function overpassGeoJson(osmJson) {
  const nodes = {};
  for (const el of osmJson.elements || []) {
    if (el.type === "node") nodes[el.id] = [el.lon, el.lat];
  }
  const features = [];
  for (const el of osmJson.elements || []) {
    if (el.type === "way" && el.geometry) {
      features.push({
        type: "Feature",
        properties: el.tags || {},
        geometry: {
          type: "LineString",
          coordinates: el.geometry.map((g) => [g.lon, g.lat]),
        },
      });
    }
  }
  return { type: "FeatureCollection", features };
}

async function fetchOverpass(query) {
  const res = await fetch(new URL("api/overpass", document.baseURI), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error("Overpass " + res.status);
  return res.json();
}

function initPmtilesOverlay(map, register) {
  const protocol = new pmtiles.Protocol();
  maplibregl.addProtocol("pmtiles", protocol.tile);

  const glHost = document.createElement("div");
  glHost.id = "gl-sync-host";
  map.getContainer().appendChild(glHost);

  let glMap = null;
  function syncGl() {
    if (!glMap) return;
    const c = map.getCenter();
    glMap.jumpTo({ center: [c.lng, c.lat], zoom: map.getZoom(), bearing: 0, pitch: 0 });
  }
  function ensureGl() {
    if (glMap) return glMap;
    const c = map.getCenter();
    glMap = new maplibregl.Map({
      container: glHost,
      style: obStyle,
      center: [c.lng, c.lat],
      zoom: map.getZoom(),
      attributionControl: false,
      interactive: false,
      maxZoom: 22,
    });
    glMap.on("load", () => {
      glMap.resize();
      syncGl();
    });
    return glMap;
  }
  map.on("move zoom resize", () => {
    syncGl();
    if (glMap) glMap.resize();
  });

  register({
    group: "territorio",
    tier: "comunidad",
    id: "huellas-vida",
    label: "Huellas de edificación (VIDA COL.pmtiles)",
    defaultOn: false,
    hint: "Visible con zoom ≥ 14",
    onChange(on) {
      glHost.style.display = on && map.getZoom() >= BUILDINGS_MIN_Z ? "block" : "none";
      if (on) {
        ensureGl();
        requestAnimationFrame(() => {
          glMap.resize();
          syncGl();
        });
      }
    },
  });
  map.on("zoomend", () => {
    const on = document.querySelector('[data-layer="huellas-vida"]')?.checked;
    if (on) {
      glHost.style.display = map.getZoom() >= BUILDINGS_MIN_Z ? "block" : "none";
    }
  });
}

function initBasemaps(map) {
  const osm = attachBasemapWithFallback(map, {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  });
  const esri = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics, USDA, USGS, AeroGRID, IGN, GIS Community",
    }
  );
  let current = "osm";
  document.getElementById("basemap-osm").addEventListener("change", () => {
    if (document.getElementById("basemap-osm").checked) {
      map.removeLayer(esri);
      map.addLayer(osm);
      current = "osm";
    }
  });
  document.getElementById("basemap-esri").addEventListener("change", () => {
    if (document.getElementById("basemap-esri").checked) {
      map.removeLayer(osm);
      map.addLayer(esri);
      current = "esri";
    }
  });
  return { osm, esri, get current() { return current; } };
}

async function initTerritorio(map, layerUi) {
  const layers = window.__TERRITORY__?.layers || {};
  const base = window.__TERRITORY__?.map?.dataBaseUrl || "./";
  const municipioUrl = layers.municipioGeojson
    ? (layers.municipioGeojson.startsWith("http") ? layers.municipioGeojson : base + layers.municipioGeojson.replace(/^\.\//, ""))
    : null;
  const unescoUrl = layers.unescoGeojson
    ? (layers.unescoGeojson.startsWith("http") ? layers.unescoGeojson : base + layers.unescoGeojson.replace(/^\.\//, ""))
    : null;
  const municipio = municipioUrl ? await fetch(municipioUrl).then((r) => r.json()) : { type: "FeatureCollection", features: [] };
  const unesco = unescoUrl ? await fetch(unescoUrl).then((r) => r.json()) : { type: "FeatureCollection", features: [] };

  const boundaryLayer = L.geoJSON(municipio, {
    style: { color: "#669348", weight: 2, fillOpacity: 0.06, fillColor: "#9DC384" },
  });
  const unescoLayer = L.geoJSON(unesco, {
    style: { color: "#0C498A", weight: 2, dashArray: "6 4", fillColor: "#B2EEFA", fillOpacity: 0.25 },
    onEachFeature(_f, layer) {
      layer.bindTooltip("Perímetro ilustrativo UNESCO 742", {
        permanent: true,
        direction: "center",
        className: "unesco-ilustrativo-tip",
      });
    },
  });

  let overpassLayer = null;
  let overpassLoading = false;

  layerUi.register({
    group: "territorio",
    tier: "comunidad",
    id: "limite-municipal",
    label: "Límite municipal OSM (rel. 1326239 / DANE 13468)",
    defaultOn: true,
    onChange(on) { on ? boundaryLayer.addTo(map) : map.removeLayer(boundaryLayer); },
  });
  layerUi.register({
    group: "territorio",
    tier: "comunidad",
    id: "unesco-742",
    label: "Centro histórico UNESCO (742) — perímetro ilustrativo",
    defaultOn: true,
    onChange(on) { on ? unescoLayer.addTo(map) : map.removeLayer(unescoLayer); },
  });
  layerUi.register({
    group: "territorio",
    tier: "comunidad",
    id: "osm-overpass",
    label: "Calles y edificios OSM (Overpass, bbox vista)",
    defaultOn: false,
    hint: "Consulta en tiempo de visualización; caché servidor ≤15 min",
    async onChange(on) {
      if (!on) {
        if (overpassLayer) map.removeLayer(overpassLayer);
        return;
      }
      if (overpassLoading) return;
      overpassLoading = true;
      const b = map.getBounds();
      const q = `[out:json][timeout:55];
(
  way["highway"](${b.getSouth()},${b.getWest()},${b.getNorth()},${b.getEast()});
  way["building"](${b.getSouth()},${b.getWest()},${b.getNorth()},${b.getEast()});
);
out geom;`;
      try {
        const data = await fetchOverpass(q);
        const gj = overpassGeoJson(data);
        if (overpassLayer) map.removeLayer(overpassLayer);
        overpassLayer = L.geoJSON(gj, {
          style(f) {
            if (f.properties.building) return { color: "#0C498A", weight: 1, fillColor: "#69B5FA", fillOpacity: 0.35 };
            return { color: "#669348", weight: 1, opacity: 0.7 };
          },
        }).addTo(map);
      } catch (e) {
        console.warn(e);
        alert("No se pudo cargar Overpass en este momento. Intente de nuevo.");
      } finally {
        overpassLoading = false;
      }
    },
  });

  boundaryLayer.addTo(map);
  unescoLayer.addTo(map);
}

function initSmartCity(map, layerUi) {
  const { points, viaInteligente } = buildExampleAssets();
  const group = L.layerGroup();
  const legendEl = document.getElementById("map-legend-ejemplo");
  const icons = {
    wifi: "#69B5FA",
    punto: "#0C498A",
    cctv: "#669348",
    ambiental: "#9DC384",
    rural: "#B2EEFA",
    control: "#0C498A",
  };
  const popupFoot =
    "<small>Ubicación de ejemplo, no dato real. Requiere datos de la Gobernación de Bolívar (FIWARE/NGSI-LD).</small>";

  for (const p of points) {
    const color = icons[p.type] || "#0C498A";
    L.circleMarker([p.lat, p.lng], {
      radius: p.type === "control" ? 9 : 6,
      fillColor: color,
      color: "#0C498A",
      weight: 2,
      fillOpacity: 0.85,
    })
      .bindPopup(
        `<div class="popup-smart"><strong>${escapeHtml(p.title)}</strong> ${EXAMPLE_CHIP}<br/>${popupFoot}</div>`
      )
      .addTo(group);
  }

  const viaLine = L.polyline(viaInteligente.coords, {
    color: "#00a9ce",
    weight: 4,
    dashArray: "8 6",
    opacity: 0.85,
  })
    .bindPopup(
      `<strong>${escapeHtml(viaInteligente.name)}</strong> ${EXAMPLE_CHIP}<br/>${popupFoot}`
    )
    .addTo(group);

  const mid = Math.floor(viaInteligente.coords.length / 2);
  const [midLat, midLng] = viaInteligente.coords[mid];
  L.marker([midLat, midLng], {
    interactive: false,
    icon: L.divIcon({
      className: "via-ejemplo-label-wrap",
      html: '<span class="via-ejemplo-label">Vía inteligente ~5 km · dato de ejemplo</span>',
      iconSize: [0, 0],
      iconAnchor: [120, 14],
    }),
  }).addTo(group);

  layerUi.register({
    group: "ciudad",
    tier: "cliente",
    id: "mompox-inteligente-ejemplo",
    label: "Activos Mompox Inteligente (ejemplo)",
    defaultOn: false,
    onChange(on) {
      if (on) group.addTo(map);
      else map.removeLayer(group);
      legendEl?.classList.toggle("visible", on);
    },
  });
}

function createLayerUi() {
  const panels = {
    territorio: document.getElementById("layers-territorio"),
    poblacion: document.getElementById("layers-poblacion"),
    ciudad: document.getElementById("layers-ciudad"),
    agua: document.getElementById("layers-agua"),
    relieve: document.getElementById("layers-relieve"),
  };
  const registry = [];
  return {
    register(def) {
      registry.push(def);
      const panel = panels[def.group];
      if (!panel) return;
      const id = def.id;
      const tier = def.tier && TIER_LABEL[def.tier]
        ? `<span class="layer-tier layer-tier--${def.tier}">${TIER_LABEL[def.tier]}</span>`
        : "";
      const label = document.createElement("label");
      label.className = "layer-row";
      label.innerHTML = `<input type="checkbox" data-layer="${id}" ${def.defaultOn ? "checked" : ""} ${def.disabled ? "disabled" : ""}/> <span class="layer-row-text">${escapeHtml(def.label)} ${tier}</span>`;
      if (def.hint) {
        const hint = document.createElement("div");
        hint.className = "layer-hint";
        hint.textContent = def.hint;
        panel.appendChild(label);
        panel.appendChild(hint);
      } else {
        panel.appendChild(label);
      }
      if (!def.disabled) {
        const input = label.querySelector("input");
        input.addEventListener("change", () => def.onChange(input.checked));
        if (def.defaultOn) def.onChange(true);
      }
    },
    registry,
  };
}

async function main() {
  const map = L.map("map", { zoomControl: true, attributionControl: true });
  const tm = territoryMap();
  map.setView([tm.center.lat, tm.center.lng], tm.zoom);
  initBasemaps(map);

  const layerUi = createLayerUi();
  initPmtilesOverlay(map, (def) => layerUi.register(def));

  await initTerritorio(map, layerUi);
  await initGbifLayer(map, layerUi);
  initSmartCity(map, layerUi);

  layerUi.register({
    group: "poblacion",
    tier: "comunidad",
    id: "panel-cnpv",
    label: "Resaltar indicadores CNPV 2018 (panel lateral)",
    defaultOn: true,
    onChange(on) {
      document.getElementById("card-poblacion").classList.toggle("highlight", on);
    },
  });

  const rasterPanel = document.getElementById("raster-panel");
  await mountRasterModules(map, (def) => layerUi.register(def), rasterPanel);

  document.getElementById("btn-centro-historico").addEventListener("click", () => {
    const c = territoryMap().center;
    map.setView([c.lat, c.lng], territoryMap().historicZoom);
    const ob = document.querySelector('[data-layer="huellas-vida"]');
    if (ob) {
      ob.checked = true;
      const entry = layerUi.registry.find((r) => r.id === "huellas-vida");
      entry?.onChange(true);
    }
  });

  document.getElementById("btn-activos-ejemplo").addEventListener("click", () => {
    const cb = document.querySelector('[data-layer="mompox-inteligente-ejemplo"]');
    if (cb) {
      cb.checked = true;
      const entry = layerUi.registry.find((r) => r.id === "mompox-inteligente-ejemplo");
      entry?.onChange(true);
    }
    document.getElementById("map-legend-ejemplo")?.classList.add("visible");
    const c2 = territoryMap().center;
    map.setView([c2.lat, c2.lng], 15);
  });

  mountGuidedTour();
  mountLayerLegendTiers();
  signalMapReady(map, "__MOMPOX_MAP_READY__");
  map.on("cth:basemap-fallback", () => console.info("Mompox twin: offline basemap fallback active"));

  window.__MOMPOX_LIVING_LAB__ = { map, layerUi };
}

function mountLayerLegendTiers() {
  const host = document.getElementById("map-layer-tiers");
  if (!host) return;
  const tiers = [
    { key: "comunidad", text: "Comunidad — datos abiertos y contexto territorial" },
    { key: "cliente", text: "Cliente — conectores municipales y socios (abierto + cerrado)" },
    { key: "innovacion", text: "Innovación — pilotos y universidades sobre el gemelo" },
  ];
  host.innerHTML = tiers
    .map(
      (t) =>
        `<span class="layer-tier layer-tier--${t.key}" title="${escapeHtml(t.text)}">${TIER_LABEL[t.key]}</span>`
    )
    .join("");
}

main().catch((e) => console.error(e));