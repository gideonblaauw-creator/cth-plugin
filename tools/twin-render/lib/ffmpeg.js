import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export function runFfmpeg(args) {
  const r = spawnSync("ffmpeg", args, { encoding: "utf8" });
  if (r.status !== 0) {
    throw new Error(`ffmpeg failed: ${r.stderr || r.stdout}`);
  }
}

export function stitchVideo(frameDir, fps, outBase, durationS) {
  const pattern = path.join(frameDir, "frame_%06d.png");
  const mp4 = `${outBase}.mp4`;
  const webm = `${outBase}.webm`;
  const poster = `${outBase}-poster.jpg`;
  const contact = `${outBase}-contact.png`;

  runFfmpeg([
    "-y",
    "-framerate",
    String(fps),
    "-i",
    pattern,
    "-c:v",
    "libx264",
    "-preset",
    "medium",
    "-crf",
    "24",
    "-pix_fmt",
    "yuv420p",
    "-an",
    "-movflags",
    "+faststart",
    mp4,
  ]);

  runFfmpeg([
    "-y",
    "-framerate",
    String(fps),
    "-i",
    pattern,
    "-c:v",
    "libvpx-vp9",
    "-b:v",
    "0",
    "-crf",
    "32",
    "-an",
    webm,
  ]);

  const midFrame = Math.max(1, Math.round((durationS * fps) / 2));
  const midPng = path.join(frameDir, `frame_${String(midFrame).padStart(6, "0")}.png`);
  if (fs.existsSync(midPng)) {
    fs.copyFileSync(midPng, poster);
  } else {
    runFfmpeg(["-y", "-i", mp4, "-ss", String(durationS / 2), "-vframes", "1", "-q:v", "2", poster]);
  }

  buildContactSheet(frameDir, fps, durationS, contact);
  return { mp4, webm, poster, contact };
}

function buildContactSheet(frameDir, fps, durationS, outPath) {
  const total = Math.round(durationS * fps);
  const picks = [0, 1, 2, 3, 4, 5].map((i) => {
    const idx = Math.min(total, Math.max(1, Math.round((i / 6) * total) || 1));
    return path.join(frameDir, `frame_${String(idx).padStart(6, "0")}.png`);
  });
  const listFile = path.join(frameDir, "_contact_list.txt");
  const valid = picks.filter((p) => fs.existsSync(p));
  if (valid.length < 2) return;
  const w = 420;
  const filter =
    valid.length === 6
      ? `[0:v]scale=${w}:-1[v0];[1:v]scale=${w}:-1[v1];[2:v]scale=${w}:-1[v2];[3:v]scale=${w}:-1[v3];[4:v]scale=${w}:-1[v4];[5:v]scale=${w}:-1[v5];[v0][v1][v2]hstack=inputs=3[top];[v3][v4][v5]hstack=inputs=3[bot];[top][bot]vstack=inputs=2`
      : `[0:v]scale=${w}:-1[v0];[1:v]scale=${w}:-1[v1];[v0][v1]hstack=inputs=2`;
  const args = ["-y", ...valid.flatMap((p) => ["-i", p]), "-filter_complex", filter, outPath];
  runFfmpeg(args);
}