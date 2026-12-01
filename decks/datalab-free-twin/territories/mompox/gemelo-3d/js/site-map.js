/**
 * MapLibre — Mompox twin (Terrarium + OSM extrusion + capas CTH).
 */
const TERRARIUM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";
const OSM_RASTER = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const JRC_GSW = "https://storage.googleapis.com/global-surface-water/tiles2021/seasonality/{z}/{x}/{y}.png";

export function zoomForExtent(lat, halfMeters, widthPx, fill = 0.62) {
  const meters = halfMeters * 2;
  const mpp = meters / (widthPx * fill);
  return Math.log2((156543.03392 * Math.cos((lat * Math.PI) / 180)) / mpp);
}

export function initMompoxMap(container, config = {}) {
  const {
    lat = 9.241486,
    lon = -74.425155,
    vertExag = 1.35,
    bearing = 35,
    pitch = 60,
    halfM = 650,
    floodLevel = 0,
  } = config;
  const w = container.clientWidth || 800;
  const base = "./data/mompox-site/";

  const map = new maplibregl.Map({
    container,
    style: {
      version: 8,
      sources: {
        osm: { type: "raster", tiles: [OSM_RASTER], tileSize: 256, attribution: "© OpenStreetMap" },
        jrc: { type: "raster", tiles: [JRC_GSW], tileSize: 256, maxzoom: 13 },
        terrain: {
          type: "raster-dem",
          tiles: [TERRARIUM],
          tileSize: 256,
          encoding: "terrarium",
          maxzoom: 15,
        },
        buildings: { type: "geojson", data: `${base}buildings.geojson` },
        volumes: { type: "geojson", data: `${base}volumes.geojson` },
        flood: { type: "geojson", data: `${base}flood-levels.geojson` },
        unesco: { type: "geojson", data: "./data/unesco-centro-historico-742.geojson" },
        gbif: { type: "geojson", data: "./data/gbif/occurrences.geojson" },
        ejemplo: { type: "geojson", data: `${base}ejemplo-activos.geojson` },
      },
      layers: [
        { id: "osm", type: "raster", source: "osm" },
        { id: "jrc", type: "raster", source: "jrc", paint: { "raster-opacity": 0.45 } },
        {
          id: "hillshade",
          type: "hillshade",
          source: "terrain",
          paint: {
            "hillshade-exaggeration": 0.55,
            "hillshade-shadow-color": "#2d4f6a",
            "hillshade-highlight-color": "#c8e8f0",
          },
        },
        {
          id: "flood-water-fill",
          type: "fill",
          source: "flood",
          filter: floodLevel > 0 ? ["==", ["get", "level"], floodLevel] : ["==", ["get", "level"], -99],
          paint: {
            "fill-color": "#69B5FA",
            "fill-opacity": 0.75,
          },
        },
        {
          id: "flood-water-outline",
          type: "line",
          source: "flood",
          filter: floodLevel > 0 ? ["==", ["get", "level"], floodLevel] : ["==", ["get", "level"], -99],
          paint: {
            "line-color": "#0C498A",
            "line-width": 1.5,
            "line-opacity": 0.92,
          },
        },
        {
          id: "volumes",
          type: "fill-extrusion",
          source: "volumes",
          paint: {
            "fill-extrusion-color": "#69B5FA",
            "fill-extrusion-height": ["get", "height_m"],
            "fill-extrusion-base": 0,
            "fill-extrusion-opacity": 0.82,
          },
        },
        {
          id: "buildings",
          type: "fill-extrusion",
          source: "buildings",
          paint: {
            "fill-extrusion-color": [
              "case",
              ["==", ["get", "flood_affected"], true],
              "#B2EEFA",
              ["==", ["get", "heritage"], true],
              "#9DC384",
              "#0C498A",
            ],
            "fill-extrusion-height": ["get", "height_m"],
            "fill-extrusion-base": 0,
            "fill-extrusion-opacity": 0.96,
          },
        },
        {
          id: "buildings-flood-outline",
          type: "line",
          source: "buildings",
          filter: ["==", ["get", "flood_affected"], true],
          paint: {
            "line-color": "#0C498A",
            "line-width": 2,
            "line-opacity": 0.95,
          },
        },
        {
          id: "unesco-line",
          type: "line",
          source: "unesco",
          paint: { "line-color": "#669348", "line-width": 2.5 },
        },
        {
          id: "gbif-pt",
          type: "circle",
          source: "gbif",
          paint: {
            "circle-radius": 4,
            "circle-color": "#B2EEFA",
            "circle-stroke-color": "#669348",
            "circle-stroke-width": 1,
          },
        },
        {
          id: "ejemplo-pt",
          type: "circle",
          source: "ejemplo",
          paint: {
            "circle-radius": 7,
            "circle-color": "#00A9CE",
            "circle-stroke-color": "#0C498A",
            "circle-stroke-width": 2,
          },
        },
      ],
    },
    center: [lon, lat],
    zoom: zoomForExtent(lat, halfM, w),
    pitch,
    bearing,
    maxPitch: 85,
    antialias: true,
  });

  const applyTerrain = () => {
    if (map.getZoom() >= 17.15) {
      map.setTerrain(null);
    } else {
      map.setTerrain({ source: "terrain", exaggeration: vertExag });
    }
  };

  map.on("load", () => {
    applyTerrain();
    map.fire("twin-idle");
  });
  map.on("moveend", applyTerrain);
  map.on("idle", () => map.fire("twin-idle"));

  let spin = null;
  const rotate = () => {
    if (spin) return;
    spin = window.setInterval(() => map.setBearing(map.getBearing() + 0.35), 50);
  };
  const stopRotate = () => {
    if (spin) window.clearInterval(spin);
    spin = null;
  };

  const setFloodLevel = (level) => {
    const lv = Number(level) || 0;
    const filter = lv > 0 ? ["==", ["get", "level"], lv] : ["==", ["get", "level"], -99];
    for (const id of ["flood-water-fill", "flood-water-outline"]) {
      if (map.getLayer(id)) map.setFilter(id, filter);
    }
  };

  const flyMagdalena = () => {
    map.jumpTo({
      center: [-74.418, 9.238],
      zoom: 16.2,
      pitch: 58,
      bearing: 118,
    });
  };

  const flyCentro = () => {
    map.jumpTo({
      center: [-74.426, 9.241],
      zoom: 17.4,
      pitch: 62,
      bearing: 75,
    });
  };

  /** Vista inundación: desde el río hacia el casco (albarrada abajo en cuadro). */
  const flyFloodInland = () => {
    map.jumpTo({
      center: [-74.42295, 9.24068],
      zoom: 17.38,
      pitch: 52,
      bearing: 196,
    });
  };

  return { map, rotate, stopRotate, setFloodLevel, flyMagdalena, flyCentro, flyFloodInland };
}