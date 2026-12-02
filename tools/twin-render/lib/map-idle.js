/** Browser-side wait for MapLibre idle (injected via page.evaluate). */
export const WAIT_MAP_IDLE_FN = `
async ({ mapExpr, timeoutMs }) => {
  const resolveMap = new Function("return " + mapExpr)();
  const map = typeof resolveMap === "function" ? resolveMap() : resolveMap;
  if (!map) return { ok: false, reason: "no map" };
  const timeout = timeoutMs || 8000;
  const raf2 = () =>
    new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const start = performance.now();
  const moving = () =>
    typeof map.isMoving === "function" ? map.isMoving() : false;
  const loaded = () =>
    typeof map.loaded === "function" ? map.loaded() : true;
  while (performance.now() - start < timeout) {
    if (loaded() && !moving()) {
      await raf2();
      return { ok: true };
    }
    await new Promise((r) => {
      if (typeof map.once === "function") {
        const done = () => r();
        map.once("idle", done);
        setTimeout(done, 120);
      } else setTimeout(r, 50);
    });
  }
  await raf2();
  return { ok: true, timedOut: true };
}
`;