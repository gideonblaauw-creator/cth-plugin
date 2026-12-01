/** OSM tiles with offline pattern fallback when CDN tiles fail (e.g. headless CI). */

export function createOfflineGridLayer() {
  if (!window.L?.gridLayer) return null;
  return L.gridLayer({
    attribution: "CTH offline preview grid",
    createTile(coords) {
      const tile = document.createElement("canvas");
      const size = 256;
      tile.width = size;
      tile.height = size;
      const ctx = tile.getContext("2d");
      ctx.fillStyle = "#dfe8ee";
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = "#9dc384";
      ctx.lineWidth = 1;
      for (let i = 0; i <= size; i += 32) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(size, i);
        ctx.stroke();
      }
      ctx.fillStyle = "#2d6a4f";
      ctx.font = "bold 13px sans-serif";
      ctx.fillText(`z${coords.z}`, 8, 20);
      return tile;
    },
  });
}

/**
 * @param {L.Map} map
 * @returns {L.TileLayer}
 */
export function attachBasemapWithFallback(map, options = {}) {
  const url = options.url || "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
  const osm = L.tileLayer(url, {
    maxZoom: options.maxZoom ?? 19,
    attribution: options.attribution || "© OpenStreetMap",
  });
  osm.addTo(map);
  let errors = 0;
  let fallbackOn = false;
  const offline = createOfflineGridLayer();
  osm.on("tileerror", () => {
    errors += 1;
    if (fallbackOn || errors < 4 || !offline) return;
    fallbackOn = true;
    map.removeLayer(osm);
    offline.addTo(map);
    map.fire("cth:basemap-fallback", { reason: "tileerror" });
  });
  osm.on("tileload", () => {
    window.__TWIN_BASEMAP__ = { mode: "osm", tilesLoaded: (window.__TWIN_BASEMAP__?.tilesLoaded || 0) + 1 };
  });
  offline?.on("tileload", () => {
    window.__TWIN_BASEMAP__ = { mode: "offline-grid", tilesLoaded: (window.__TWIN_BASEMAP__?.tilesLoaded || 0) + 1 };
  });
  return osm;
}

export function signalMapReady(map, key = "__TWIN_MAP_READY__") {
  let done = false;
  const mark = () => {
    if (done && window[key]) return;
    done = true;
    window[key] = true;
    window.dispatchEvent(new CustomEvent("cth-twin-map-ready", { detail: { key } }));
    try {
      map.invalidateSize();
    } catch {
      /* ignore */
    }
  };
  map.whenReady(() => {
    setTimeout(mark, 300);
    setTimeout(mark, 1500);
  });
  let tiles = 0;
  map.on("tileload", () => {
    tiles += 1;
    if (tiles >= 2) mark();
  });
}