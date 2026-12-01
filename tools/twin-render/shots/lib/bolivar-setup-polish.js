export const BOLIVAR_SETUP_POLISH = `(() => {
  const map = window.__cthTwinMap;
  if (!map) throw new Error("no __cthTwinMap");
  window.__bolivarGemelo?.disablePlume?.();
  window.__smokeSource = { lng: -74.05119, lat: 4.7578 };
  for (let i = 0; i < 16; i++) {
    const id = "plume-haze-" + i;
    if (map.getLayer(id)) {
      map.setLayoutProperty(id, "visibility", "none");
    }
  }
  if (map.getLayer("pin-col")) {
    map.setLayoutProperty("pin-col", "visibility", "none");
  }
  const host =
    document.querySelector(".blab-gemelo-map-wrap") ||
    document.querySelector(".maplibregl-map")?.parentElement ||
    document.querySelector(".maplibregl-map");
  if (host) {
    host.style.position = "relative";
    let canvas = document.getElementById("cth-smoke-overlay");
    if (!canvas) {
      canvas = document.createElement("canvas");
      canvas.id = "cth-smoke-overlay";
      canvas.width = 1280;
      canvas.height = 800;
      canvas.style.cssText =
        "position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:9998";
      host.appendChild(canvas);
    }
  }
})()`;