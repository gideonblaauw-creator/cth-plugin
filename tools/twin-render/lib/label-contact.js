import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

/**
 * Build 2×3 contact sheet with ffmpeg drawtext labels (bearing, flood level, etc.).
 * @param {string[]} framePaths length 6
 * @param {string[]} labels length 6
 * @param {string} outPath
 */
export function labeledContactSheet(framePaths, labels, outPath) {
  const existing = framePaths.filter((p) => fs.existsSync(p));
  if (existing.length < 6) throw new Error("need 6 frames for contact sheet");
  const w = 420;
  const parts = existing.map((_, i) => `[${i}:v]scale=${w}:-1,drawtext=text='${escapeDrawtext(labels[i])}':fontsize=18:fontcolor=white:box=1:boxcolor=black@0.6:boxborderw=4:x=8:y=8[v${i}]`);
  const top = "[v0][v1][v2]hstack=inputs=3[top]";
  const bot = "[v3][v4][v5]hstack=inputs=3[bot]";
  const stack = "[top][bot]vstack=inputs=2";
  const filter = `${parts.join(";")};${top};${bot};${stack}`;
  const args = ["-y", ...existing.flatMap((p) => ["-i", p]), "-filter_complex", filter, outPath];
  const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
}

function escapeDrawtext(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\\'");
}