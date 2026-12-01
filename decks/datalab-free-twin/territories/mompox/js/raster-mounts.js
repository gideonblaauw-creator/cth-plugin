const GROUP_SLUG = {
  "Agua y riesgo": "agua",
  Relieve: "relieve",
  Imágenes: "relieve",
};

const RASTER_TIER = {
  "surface-water": "comunidad",
  "flood-hazard": "comunidad",
  terrain: "comunidad",
  imagery: "comunidad",
};

/** Bridge MAKER B raster modules (`modules/raster/index.js`) into the Living Lab layer panel. */
export async function mountRasterModules(map, registerLayer, panelEl) {
  let registryMod;
  try {
    registryMod = await import("../modules/raster/index.js");
  } catch (e) {
    console.warn("Raster registry no disponible", e);
    registerLayer({
      id: "agua-placeholder",
      group: "agua",
      label: "Capas agua y riesgo",
      disabled: true,
      hint: "en preparación",
    });
    registerLayer({
      id: "relieve-placeholder",
      group: "relieve",
      label: "Capas relieve",
      disabled: true,
      hint: "en preparación",
    });
    return [];
  }

  const active = new Map();
  for (const entry of registryMod.rasterRegistry) {
    const group = GROUP_SLUG[entry.group] || "agua";
    registerLayer({
      group,
      tier: RASTER_TIER[entry.id] || "comunidad",
      id: entry.id,
      label: entry.label,
      defaultOn: false,
      onChange(on) {
        const prev = active.get(entry.id);
        if (prev) {
          prev.remove?.();
          active.delete(entry.id);
        }
        if (on) {
          entry
            .load()
            .then((mod) => {
              mod.addTo(map, panelEl);
              active.set(entry.id, mod);
            })
            .catch((err) => {
              console.error(err);
              if (panelEl) {
                panelEl.innerHTML = `<p style="font-size:12px;color:#a06000">No se pudo cargar ${entry.label}.</p>`;
              }
            });
        } else if (panelEl && active.size <= 1) {
          panelEl.innerHTML = "";
        }
      },
    });
  }
  return registryMod.rasterRegistry.map((r) => r.id);
}