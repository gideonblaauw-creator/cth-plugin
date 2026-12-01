import { spawnSync } from "node:child_process";
import fs from "node:fs";

/** 3×4 contact sheet from up to 12 PNG frames (scaled). */
export function montage12(framePaths, outPath, cellW = 320) {
  const paths = framePaths.filter((p) => fs.existsSync(p)).slice(0, 12);
  if (paths.length < 1) throw new Error("no frames for contact sheet");
  const n = paths.length;
  const cols = 4;
  const rows = Math.ceil(n / cols);
  const scales = paths.map((_, i) => `[${i}:v]scale=${cellW}:-1[v${i}]`).join(";");
  const rowStacks = [];
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    const inputs = [];
    for (let c = 0; c < cols && idx < n; c++, idx++) {
      inputs.push(`[v${idx - (r * cols) - (idx - r * cols - c)}]`);
    }
  }
  const tiles = paths.map((_, i) => `[v${i}]`).join("");
  const layout = Array.from({ length: rows }, (_, r) =>
    paths
      .slice(r * cols, r * cols + cols)
      .map((_, c) => `${c * cellW}_0`)
      .join("|"),
  ).join("|");

  const rowFilters = [];
  for (let r = 0; r < rows; r++) {
    const slice = paths.slice(r * cols, r * cols + cols);
    const ins = slice.map((_, c) => `[v${r * cols + c}]`).join("");
    rowFilters.push(`${ins}hstack=inputs=${slice.length}[row${r}]`);
  }
  const vert = rowFilters.map((_, r) => `[row${r}]`).join("");
  const filter = `${scales};${rowFilters.join(";")};${vert}vstack=inputs=${rows}`;
  const args = ["-y", ...paths.flatMap((p) => ["-i", p]), "-filter_complex", filter, outPath];
  const res = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (res.status !== 0) {
    throw new Error(res.stderr || res.stdout);
  }
  return outPath;
}