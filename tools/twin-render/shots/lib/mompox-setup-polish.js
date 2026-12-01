export const MOMPOX_SETUP_POLISH = `(() => {
  const map = window.__mompoxMap;
  const ctl = window.__mompoxMapCtl;
  if (!map || !ctl) throw new Error("no mompox map");
  map.stop();
  const center = map.getCenter();
  const zoom = map.getZoom() + 0.85;
  const pitch = 52;
  const bearing = map.getBearing();
  map.jumpTo({ center, zoom, pitch, bearing });
  window.__twinBase = { bearing, pitch, zoom, center: { lng: center.lng, lat: center.lat } };
  map.setPaintProperty("flood-water-fill", "fill-color", "#00C8F5");
  map.setPaintProperty("flood-water-fill", "fill-opacity", 0.88);
  if (map.getLayer("flood-water-outline")) {
    map.setPaintProperty("flood-water-outline", "line-color", "#0077B6");
    map.setPaintProperty("flood-water-outline", "line-opacity", 0.85);
    map.setPaintProperty("flood-water-outline", "line-width", 2.2);
  }
  let hud = document.getElementById("cth-flood-hud");
  if (!hud) {
    hud = document.createElement("div");
    hud.id = "cth-flood-hud";
    hud.style.cssText =
      "position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:9999;" +
      "background:#0C498A;color:#fff;font:700 32px/1.1 Inter,system-ui,sans-serif;" +
      "padding:14px 28px;border-radius:10px;box-shadow:0 6px 24px rgba(12,73,138,.45);" +
      "letter-spacing:0.02em;text-shadow:0 1px 2px rgba(0,0,0,.25)";
    hud.textContent = "Nivel +0.0 m";
    document.body.appendChild(hud);
  }
  ctl.setFloodLevel(0);
})()`;