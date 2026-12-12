/** Official CTH reveal palette (checker + cleantechhub-brand). */
const BRAND_HEX = new Set([
  "#0c498a",
  "#b2eefa",
  "#9dc384",
  "#669348",
  "#69b5fa",
  "#ffffff",
  "#fff",
  // Neutral text/UI greys allowed in layouts
  "#333333",
  "#666666",
  "#999999",
  "#cccccc",
  "#000000",
  "#000",
]);

/** REIN Hubs palette (skills/rein-hubs-brand) — decks with deck-meta.json brand: "REIN". */
const REIN_BRAND_HEX = new Set([
  "#335d4f",
  "#ff6633",
  "#222a27",
  "#5f6663",
  "#c9d6d1",
  "#f1f5f3",
  "#ffffff",
  "#fff",
  "#333333",
  "#666666",
  "#999999",
  "#cccccc",
  "#000000",
  "#000",
  ...BRAND_HEX,
]);

const ALLOWED_FONTS = [
  "open sans",
  "pt sans",
  "hind",
  "titillium web",
  "sans-serif",
  "monospace",
];

module.exports = { BRAND_HEX, REIN_BRAND_HEX, ALLOWED_FONTS };
