/** Capa Comunidad — ocurrencias GBIF CC0/CC BY en bbox Mompox (muestra 145 / 12.478 API). */

const GBIF_URL = "data/gbif/occurrences.geojson?v=20261130c";

let gbifLayer = null;

export async function initGbifLayer(map, layerUi) {
  let gj;
  try {
    const res = await fetch(GBIF_URL);
    if (!res.ok) throw new Error(String(res.status));
    gj = await res.json();
  } catch (e) {
    console.warn("GBIF", e);
    layerUi.register({
      group: "territorio",
      id: "gbif-biodiversidad",
      tier: "comunidad",
      label: "Biodiversidad (GBIF) — no disponible",
      defaultOn: false,
      disabled: true,
      hint: "Error al cargar GeoJSON local",
    });
    return;
  }

  gbifLayer = L.geoJSON(gj, {
    pointToLayer(_f, latlng) {
      return L.circleMarker(latlng, {
        radius: 6,
        fillColor: "#669348",
        color: "#669348",
        weight: 2,
        fillOpacity: 0.88,
      });
    },
    onEachFeature(f, layer) {
      const p = f.properties || {};
      const sp = p.species || "taxón sin nombre";
      const yr = p.year != null ? ` · ${p.year}` : "";
      const lic = p.license
        ? `<br/><small>Licencia: ${String(p.license).replace(/https?:\/\/creativecommons.org\/licenses\//, "CC ")}</small>`
        : "";
      layer.bindPopup(
        `<div class="popup-smart"><strong>${escapeHtml(sp)}</strong>${yr}${lic}<br/><small>Fuente: <a href="https://www.gbif.org" target="_blank" rel="noopener">GBIF</a> — CC0/CC BY en esta capa</small></div>`
      );
    },
  });

  layerUi.register({
    group: "territorio",
    id: "gbif-biodiversidad",
    tier: "comunidad",
    label: "Biodiversidad reportada (GBIF, CC0/CC BY)",
    defaultOn: false,
    hint: "145 registros en muestra; 12.478 en API para el bbox; mayoría aves",
    onChange(on) {
      if (!gbifLayer) return;
      if (on) gbifLayer.addTo(map);
      else map.removeLayer(gbifLayer);
    },
  });
}

function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
}