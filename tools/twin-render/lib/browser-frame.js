/** Evaluate a shot `frame_apply.js` arrow-function source in the page. */
export const RUN_FRAME_APPLY = `
async ({ source, args }) => {
  const fn = (0, eval)("(" + source + ")");
  return await fn(args);
}
`;

/** Resolve live MapLibre map — hooked twin, mompox, or container symbol. */
export const RESOLVE_MAP_AND_STATE = `
() => {
  const pick = (m) =>
    m && typeof m.getBearing === "function" && typeof m.setBearing === "function" ? m : null;
  if (pick(window.__cthTwinMap)) return { map: window.__cthTwinMap, via: "__cthTwinMap" };
  if (pick(window.__mompoxMap)) return { map: window.__mompoxMap, via: "__mompoxMap" };
  const ctl = window.__mompoxMapCtl;
  if (ctl?.map && pick(ctl.map)) return { map: ctl.map, via: "__mompoxMapCtl.map" };
  if (pick(window.map)) return { map: window.map, via: "window.map" };
  const el = document.querySelector(".maplibregl-map");
  if (el) {
    for (const s of Object.getOwnPropertySymbols(el)) {
      const v = el[s];
      if (pick(v)) return { map: v, via: "symbol" };
    }
    if (el._map && pick(el._map)) return { map: el._map, via: "el._map" };
  }
  return { map: null, via: null };
}
`;

export const APPLY_MAP_CAMERA = `
({ targetBearing, targetPitch }) => {
  const pick = (m) =>
    m && typeof m.getBearing === "function" && typeof m.setBearing === "function" ? m : null;
  let map =
    pick(window.__cthTwinMap) ||
    pick(window.__mompoxMap) ||
    pick(window.__mompoxMapCtl?.map) ||
    pick(window.map);
  if (!map) {
    const el = document.querySelector(".maplibregl-map");
    if (el) {
      for (const s of Object.getOwnPropertySymbols(el)) {
        const v = el[s];
        if (pick(v)) {
          map = v;
          break;
        }
      }
    }
  }
  if (!map) return { ok: false, reason: "no map" };
  map.stop?.();
  if (typeof window.__mompoxOrbitTimer !== "undefined" && window.__mompoxOrbitTimer) {
    clearInterval(window.__mompoxOrbitTimer);
    window.__mompoxOrbitTimer = null;
  }
  map.setBearing(targetBearing);
  if (targetPitch != null) map.setPitch(targetPitch);
  map.triggerRepaint?.();
  const got = map.getBearing();
  return {
    ok: true,
    targetBearing,
    actualBearing: got,
    delta: Math.abs(((got - targetBearing + 540) % 360) - 180),
    pitch: map.getPitch?.(),
  };
}
`;

export const PLOME_PIXEL_CHECK = `
() => {
  const canvas = document.querySelector(".maplibregl-canvas");
  if (!canvas || canvas.width < 10) return { ok: false, reason: "no canvas" };
  const gl = canvas.getContext("webgl") || canvas.getContext("webgl2");
  if (!gl) return { ok: false, reason: "no webgl" };
  const w = canvas.width;
  const h = canvas.height;
  const buf = new Uint8Array(w * h * 4);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
  let greenish = 0;
  for (let i = 0; i < buf.length; i += 4) {
    const r = buf[i];
    const g = buf[i + 1];
    const b = buf[i + 2];
    if (g > 140 && g > r + 30 && g > b + 10) greenish++;
  }
  return { ok: greenish > 200, greenish, total: w * h };
}
`;