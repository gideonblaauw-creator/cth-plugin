/** Inline helper: resolve MapLibre map for idle wait and bearing tracks. */
export const RESOLVE_MAP_EXPR = `(() => {
  if (window.__cthTwinMap) return window.__cthTwinMap;
  if (window.__mompoxMap) return window.__mompoxMap;
  const c = document.querySelector(".maplibregl-map");
  if (c) {
    for (const s of Object.getOwnPropertySymbols(c)) {
      const v = c[s];
      if (v && typeof v.getBearing === "function") return v;
    }
  }
  return null;
})()`;