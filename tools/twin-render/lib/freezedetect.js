import { spawnSync } from "node:child_process";

/** Run ffmpeg freezedetect; return parsed summary text lines. */
export function runFreezeDetect(mp4Path) {
  const r = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-i",
      mp4Path,
      "-vf",
      "freezedetect=n=-60dB:d=0.35",
      "-map",
      "0:v:0",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8" }
  );
  const text = (r.stderr || "") + (r.stdout || "");
  const lines = text
    .split("\n")
    .filter((l) => /freezedetect|freeze_start|freeze_end|freeze_duration/.test(l));
  return { stderrExcerpt: lines.join("\n"), exit: r.status };
}