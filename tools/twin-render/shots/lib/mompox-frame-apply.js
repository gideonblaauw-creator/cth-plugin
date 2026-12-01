export const MOMPOX_FRAME_APPLY = `({ t, frame, pitch }) => {
  const map = window.__mompoxMap;
  const ctl = window.__mompoxMapCtl;
  const base = window.__twinBase;
  if (!map || !base || !ctl) return { ok: false, reason: "no map/ctl" };
  const targetBearing = base.bearing + t * 360;
  map.jumpTo({
    center: [base.center.lng, base.center.lat],
    bearing: targetBearing,
    pitch: pitch || base.pitch || 52,
    zoom: base.zoom,
  });
  map.stop();
  let flood = 0;
  if (t < 0.12) flood = 0;
  else if (t < 0.48) flood = Math.min(2, ((t - 0.12) / 0.36) * 2);
  else if (t < 0.82) flood = 2;
  else flood = Math.max(0, 2 - ((t - 0.82) / 0.18) * 2);
  const lv = Math.round(flood * 10) / 10;
  ctl.setFloodLevel(lv);
  const slider = document.getElementById("flood-slider");
  if (slider) {
    slider.value = String(lv);
    slider.dispatchEvent(new Event("input", { bubbles: true }));
    slider.dispatchEvent(new Event("change", { bubbles: true }));
  }
  map.setPaintProperty("flood-water-fill", "fill-color", "#00C8F5");
  map.setPaintProperty("flood-water-fill", "fill-opacity", 0.86 + Math.min(0.08, lv * 0.04));
  const hud = document.getElementById("cth-flood-hud");
  if (hud) hud.textContent = "Nivel +" + lv.toFixed(1) + " m";
  const filter = map.getFilter("flood-water-fill");
  const filterLevel = Array.isArray(filter) ? filter[2] : null;
  const actualBearing = map.getBearing();
  return {
    ok: true,
    targetBearing,
    actualBearing,
    flood: lv,
    filterLevel,
  };
}`;