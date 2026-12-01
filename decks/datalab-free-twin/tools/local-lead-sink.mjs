#!/usr/bin/env node
/**
 * Local lead sink — logs email-shaped payloads; does not send mail.
 * Pair with tools/serve.sh (same origin /api/territory-lead).
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";

const PORT = Number(process.env.CTH_LEAD_SINK_PORT || 8791);
const OUT = process.env.CTH_LEAD_SINK_OUT || path.join("..", "review", "lead-sink-log.jsonl");

const rate = new Map();
const RATE_MS = 60_000;

function appendLog(entry) {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.appendFileSync(OUT, JSON.stringify(entry) + "\n");
}

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }
  if (req.url !== "/api/territory-lead" || req.method !== "POST") {
    res.writeHead(404, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "not_found" }));
    return;
  }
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
    res.end(JSON.stringify({ error: "invalid_json" }));
    return;
  }
  if (json.website) {
    res.writeHead(200);
    res.end(JSON.stringify({ ok: true, ignored: "honeypot" }));
    return;
  }
  const emailPayload = {
    to: "gideon.blaauw@cleantechhub.net",
    subject: `[Datalab twin lead] ${json.territory_id || "unknown"} — ${json.use_case || json.type}`,
    body_text: [
      `Territory: ${json.territory_name} (${json.territory_id})`,
      `Use case: ${json.use_case}`,
      `Name: ${json.name}`,
      `Organisation: ${json.organisation}`,
      `Email: ${json.email}`,
      `Message: ${json.message || ""}`,
      `Consent Ley 1581: ${json.consent_law1581}`,
      `Source twin: ${json.source_twin_url}`,
      `Page: ${json.page_url}`,
      `Submitted: ${json.submitted_at}`,
    ].join("\n"),
    meta: json,
  };
  rate.set(ip, Date.now());
  appendLog({ received_at: new Date().toISOString(), emailPayload });
  console.log("[lead-sink]", emailPayload.subject);
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ ok: true, sink: "local", logged: true }));
});

server.listen(PORT, () => {
  console.log(`Lead sink http://127.0.0.1:${PORT}/api/territory-lead → ${path.resolve(OUT)}`);
});