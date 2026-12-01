import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export function runFfmpeg(args) {
  const r = spawnSync("ffmpeg", ["-y", ...args], { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error(`ffmpeg failed: ${r.stderr?.slice(-800)}`);
  }
  return r;
}

export function stitchFromFrames(framesDir, fps, outMp4, pattern = "frame_%06d.png") {
  const list = fs
    .readdirSync(framesDir)
    .filter((f) => f.endsWith(".png"))
  const firstPattern = path.join(framesDir, list[0] || pattern);
  const startNumber = 1;
  runFfmpeg([
    "-framerate",
    String(fps),
    "-start_number",
    String(startNumber),
    "-i",
    path.join(framesDir, pattern),
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-crf",
    "24",
    "-preset",
    "medium",
    "-movflags",
    "+faststart",
    outMp4,
  ]);
  return outMp4;
}

export function contactSheetMontage(inputGlobs, outPath, cols = 4) {
  const n = inputGlobs.length;
  const rows = Math.ceil(n / cols);
  const layout = Array.from({ length: rows }, (_, r) =>
    inputGlobs.slice(r * cols, r * cols + cols).join("|"),
  ).join("|");
  runFfmpeg([
    "-i",
    inputGlobs[0],
    ...inputGlobs.slice(1).flatMap((p) => ["-i", p]),
    "-filter_complex",
    `nullsrc=size=1x1[dummy];${inputGlobs.map((_, i) => `[${i}:v]scale=320:-1[v${i}]`).join(";")};` +
      inputGlobs.map((_, i) => `[v${i}]`).join("") +
      `xstack=inputs=${n}:layout=${layout}`,
    outPath,
  ]);
}