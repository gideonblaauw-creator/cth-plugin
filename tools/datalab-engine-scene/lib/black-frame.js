import fs from "node:fs";
import { PNG } from "pngjs";

/**
 * Returns true if the PNG looks mostly black (SwiftShader failure / no GL draw).
 */
export function isBlackFrame(pngPath, { darkThreshold = 32, darkRatio = 0.88 } = {}) {
  const buf = fs.readFileSync(pngPath);
  const png = PNG.sync.read(buf);
  let dark = 0;
  const n = png.width * png.height;
  for (let i = 0; i < png.data.length; i += 4) {
    const r = png.data[i];
    const g = png.data[i + 1];
    const b = png.data[i + 2];
    const lum = (r + g + b) / 3;
    if (lum < darkThreshold) dark++;
  }
  return { black: dark / n >= darkRatio, darkRatio: dark / n, width: png.width, height: png.height };
}