/**
 * Load territory.json for the current twin folder and expose globals for legacy modules.
 */
export async function loadTerritoryConfig(configUrl = "territory.json") {
  const res = await fetch(configUrl, { cache: "no-store" });
  if (!res.ok) throw new Error(`territory config ${res.status}`);
  const cfg = await res.json();
  window.__TERRITORY__ = cfg;
  document.documentElement.dataset.territoryId = cfg.id;
  return cfg;
}

export function applyTerritoryToDocument(cfg) {
  const h1 = document.querySelector("[data-territory-title]");
  const sub = document.querySelector("[data-territory-subtitle]");
  if (h1) h1.textContent = `${cfg.name} — gemelo territorial (piloto)`;
  if (sub) sub.textContent = cfg.subtitle || "";
  document.title = `Living Lab ${cfg.name} · CTH Datalab`;
}