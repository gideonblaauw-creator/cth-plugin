#!/usr/bin/env node
/**
 * Single-origin dev server: static files + POST /api/territory-lead → sink logic (no outbound email).
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const OUT = path.join(ROOT, "review", "lead-sink-log.jsonl");
const PORT = Number(process.env.CTH_TWIN_DEV_PORT || 8877);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "text/json; charset=utf-8",
  ".geojson": "application/geo+json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".pdf": "application/pdf",
};

const rate = new Map();
const RATE_MS = 60_000;

function appendLog(entry) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.appendFileSync(OUT, JSON.stringify(entry) + "\n");
}

function serveFile(urlPath, res) {
  const safe = path.normalize(urlPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT, safe);
  if (urlPath.endsWith("/")) filePath = path.join(filePath, "index.html");
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/api/territory-lead" && req.method === "POST") {
    const ip = req.socket.remoteAddress || "local";
    const last = rate.get(ip) || 0;
    if (Date.now() - last < RATE_MS) {
      res.writeHead(429, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "rate_limited" }));
      return;
    }
    let body = "";
    for await (const chunk of req) body += chunk;
    let json;
    try {
      json = JSON.parse(body);
    } catch {
      res.writeHead(400);
      res.end("{}");
      return;
    }
    const emailPayload = {
      to: "gideon.blaauw@cleantechhub.net",
      subject: `[Datalab twin lead] ${json.territory_id} — ${json.use_case || json.type}`,
      body_text: JSON.stringify(json, null, 2),
      meta: json,
    };
    rate.set(ip, Date.now());
    appendLog({ received_at: new Date().toISOString(), emailPayload });
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true, sink: "local", logged: true }));
    return;
  }
  const rel = decodeURIComponent(url.pathname).replace(/^\//, "");
  serveFile(rel, res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Twin dev http://127.0.0.1:${PORT}/territories/bolivar/`);
});