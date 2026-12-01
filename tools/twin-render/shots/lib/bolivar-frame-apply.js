export const BOLIVAR_FRAME_APPLY = `({ t, frame, pitch }) => {
  const map = window.__cthTwinMap;
  const base = window.__twinBase;
  if (!map || !base) return { ok: false, reason: "no map/base" };
  const targetBearing = base.bearing + t * 360;
  map.jumpTo({ bearing: targetBearing, pitch: pitch || 60, zoom: base.zoom });
  map.stop();
  for (let hi = 0; hi < 16; hi++) {
    const hid = "plume-haze-" + hi;
    if (map.getLayer(hid)) map.setLayoutProperty(hid, "visibility", "none");
  }
  if (map.getLayer("pin-col")) map.setLayoutProperty("pin-col", "visibility", "none");
  const setR = (sel, v) => {
    const el = document.querySelector(sel);
    if (!el) return;
    el.value = String(Math.round(v * 10) / 10);
  };
  const hour =
    t < 0.5 ? 7 + (18 - 7) * (t / 0.5) : 18 - (18 - 7) * ((t - 0.5) / 0.5);
  const windDir =
    t < 0.35
      ? 45 + 90 * (t / 0.35)
      : t < 0.7
        ? 135 + 90 * ((t - 0.35) / 0.35)
        : 225 - 180 * ((t - 0.7) / 0.3);
  const windSpd = t < 0.5 ? 3.5 + 2.5 * (t / 0.5) : 6 - 2.5 * ((t - 0.5) / 0.5);
  setR("#blab-gemelo-plume-hour", hour);
  setR("#blab-gemelo-plume-wind-dir", windDir);
  setR("#blab-gemelo-plume-wind-spd", windSpd);
  setR("#blab-gemelo-plume-slider", 70 + 20 * Math.sin(t * Math.PI * 2));
  const canvas = document.getElementById("cth-smoke-overlay");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const src = map.project([
      window.__smokeSource.lng,
      window.__smokeSource.lat,
    ]);
    const wind = (windDir * Math.PI) / 180;
    const spd = Math.max(1.5, windSpd);
    const n = 110;
    const fi = frame || Math.round(t * 360);
    for (let i = 0; i < n; i++) {
      const seed = (fi * 97 + i * 131) % 1000;
      const age = ((seed / 1000 + (i % 17) * 0.04) % 1);
      const drift = age * (90 + spd * 18);
      const x =
        src.x +
        Math.sin(wind) * drift +
        Math.cos(wind * 0.7 + i) * (6 + age * 18);
      const y =
        src.y -
        age * (55 + spd * 6) +
        Math.sin(wind * 1.1 + i * 0.3) * (4 + age * 8);
      const w = 6 + age * 38;
      const h = 4 + age * 24;
      const alpha = (1 - age) * (0.22 + (i % 5) * 0.05);
      const g = 228 + (i % 4) * 6;
      ctx.fillStyle = "rgba(" + g + "," + g + "," + (g + 4) + "," + alpha + ")";
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, wind + (i % 3) * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let layer = 0; layer < 5; layer++) {
      const la = 0.14 * (1 - layer / 5);
      const ly = src.y - layer * 22 - (fi % 11) * 2;
      const lx = src.x + Math.sin(wind) * layer * 25;
      const grad = ctx.createRadialGradient(lx, ly, 4, lx, ly, 55 + layer * 20);
      grad.addColorStop(0, "rgba(245,245,240," + la + ")");
      grad.addColorStop(1, "rgba(245,245,240,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(
        lx,
        ly,
        40 + layer * 28 + Math.sin(wind) * 15,
        20 + layer * 10,
        wind,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }
  const actualBearing = map.getBearing();
  return {
    ok: true,
    targetBearing,
    actualBearing,
    hour: Math.round(hour),
    windDir: Math.round(windDir),
    windSpd: Math.round(windSpd * 10) / 10,
    plumeVisible: "canvas",
  };
}`;