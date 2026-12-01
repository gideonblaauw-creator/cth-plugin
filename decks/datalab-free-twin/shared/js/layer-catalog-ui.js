/**
 * Populate "Capas abiertas" from territory.json `openLayers` + wire toggles.
 * @param {HTMLElement} panel
 * @param {object} cfg territory config
 * @param {Record<string, { layer: object, defaultOn?: boolean }>} registry
 */
export function renderOpenLayersPanel(panel, cfg, registry) {
  if (!panel) return;
  panel.innerHTML = "";
  const list = cfg.openLayers || [];
  if (!list.length) {
    panel.innerHTML = "<p class=\"hint\">Sin capas en territory.json</p>";
    return;
  }
  const intro = document.createElement("p");
  intro.className = "hint";
  intro.textContent = `${cfg.name} · ${list.length} capas abiertas (config)`;
  panel.appendChild(intro);
  for (const def of list) {
    const entry = registry[def.id];
    if (!entry) continue;
    const id = `ly-${def.id}`;
    const row = document.createElement("label");
    row.className = "layer-row";
    const on = def.defaultOn !== false && entry.defaultOn !== false;
    row.innerHTML = `<input type="checkbox" id="${id}" ${on ? "checked" : ""}/> <span>${def.label}</span>`;
    panel.appendChild(row);
    row.querySelector("input").addEventListener("change", (ev) => {
      const layer = entry.layer;
      const map = entry.map;
      if (!layer || !map) return;
      if (ev.target.checked) layer.addTo(map);
      else map.removeLayer(layer);
    });
    if (on && entry.map && entry.layer) entry.layer.addTo(entry.map);
  }
}