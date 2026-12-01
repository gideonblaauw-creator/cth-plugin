import { loadTerritoryConfig, applyTerritoryToDocument } from "../../../shared/js/territory-config.js";
import { mountCaptureLayer } from "../../../shared/js/capture-layer.js";

const cfg = await loadTerritoryConfig("./territory.json");
applyTerritoryToDocument(cfg);
mountCaptureLayer(cfg);

export { cfg };