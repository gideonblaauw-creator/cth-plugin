/** Synthetic Mompox Inteligente asset positions — dossier Fase I (jul 2025). Not real coordinates. */
export const EXAMPLE_CHIP =
  '<span class="chip-ejemplo">dato de ejemplo</span>';

const CENTRE = { lat: 9.241486, lng: -74.425155 };

function ring(count, radiusDeg, type, labelPrefix) {
  const items = [];
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count + (type.length % 7) * 0.04;
    items.push({
      type,
      lat: CENTRE.lat + Math.sin(a) * radiusDeg,
      lng: CENTRE.lng + Math.cos(a) * radiusDeg * 1.15,
      title: `${labelPrefix} ${i + 1}`,
    });
  }
  return items;
}

export function buildExampleAssets() {
  const wifi = ring(14, 0.012, "wifi", "Zona Wi‑Fi gratuita");
  const puntos = ring(6, 0.006, "punto", "Punto inteligente");
  const cctv = ring(20, 0.018, "cctv", "Punto de videovigilancia");
  const ambiental = ring(4, 0.009, "ambiental", "Estación de monitoreo ambiental");
  const rural = ring(12, 0.055, "rural", "Nodo de conectividad rural");
  const centroControl = [
    {
      type: "control",
      lat: CENTRE.lat + 0.002,
      lng: CENTRE.lng - 0.003,
      title: "Centro de control",
    },
  ];
  const viaInteligente = {
    type: "line",
    name: "Corredor vía inteligente (~5 km) — dato de ejemplo",
    coords: [
      [CENTRE.lat + 0.02, CENTRE.lng - 0.08],
      [CENTRE.lat + 0.015, CENTRE.lng - 0.05],
      [CENTRE.lat + 0.012, CENTRE.lng - 0.02],
      [CENTRE.lat + 0.01, CENTRE.lng + 0.01],
      [CENTRE.lat + 0.008, CENTRE.lng + 0.04],
    ],
  };
  return {
    points: [...wifi, ...puntos, ...cctv, ...ambiental, ...rural, ...centroControl],
    viaInteligente,
    stats: {
      wifi: 14,
      puntos: 6,
      cctv: 20,
      ambiental: 4,
      control: 1,
      viaKm: 5,
      rural: 12,
    },
    dossierRef:
      "Gobernación de Bolívar — Mompox Inteligente (dossier jul 2025, Fase I: ecosistema digital)",
  };
}