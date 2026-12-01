# Stubs — Datalab free twin wedge (1 Dec 2026)

Draft PR only. Nothing deploys, merges, or changes DNS/Caddy without Gideon GO.

## What is stubbed

| Item | Status |
|------|--------|
| Outbound email to `gideon.blaauw@cleantechhub.net` | **Stubbed** — `tools/proxy-server.mjs` writes `review/lead-sink-log.jsonl` (test payload only) |
| n8n production webhook | **Stubbed** — env key name only: `N8N_WEBHOOK_TERRITORY_TWIN_LEAD` in Infisical project `cth-agents` |
| Mompox 3D `data/mompox-site/*.geojson` | **Not in repo** — clone from live pilot or VPS; 2D municipal/UNESCO geojson included |
| Mompox `assets/` hero images | **Not in repo** — optional; page works without logo image |
| `territories/bolivar` on `datalab.cleantechhub.net` | **Not deployed** — local/template only until GO |
| Report PDFs | **Minimal stub PDFs** under `territories/*/reports/` for gated-download flow |

## What Gideon must provide (to go live)

1. **Infisical** — Create or confirm secret **`N8N_WEBHOOK_TERRITORY_TWIN_LEAD`**: HTTPS webhook URL for an n8n workflow that sends email to `gideon.blaauw@cleantechhub.net` only (no Slack/CRM).
2. **n8n workflow** — Pattern: Webhook (POST JSON) → Function (format subject/body with `territory_id`, `use_case`, `source_twin_url`) → Email node. Reuse spam guard fields: ignore if `website` set; honour `consent_law1581 === false` as drop.
3. **Caddy/VPS route** — After merge: copy `decks/datalab-free-twin/territories/*` to datalab static tree **or** sync from cth-datalab repo (separate GO).
4. **Runtime endpoint** — Set reverse proxy `POST /api/territory-lead` on the twin host to n8n webhook (or set meta `cth-lead-endpoint` in HTML). **Do not** commit the webhook URL.
5. **Mompox data bundle** — If 3D gemelo must run off-repo: rsync `data/mompox-site/` from production.

## Existing pattern (reference only)

CleantechHUB diagnostico lead posts to `https://agents.cleantechhub.net/diagnostico/lead` with consent checkbox (see `artifacts/diagnostico-consent-checkbox-ticket.md`). Territory twins use the same consent wording style; endpoint is **separate** and territory-scoped.

## Infisical read (production)

Hands/runtime should resolve:

- Key name: `N8N_WEBHOOK_TERRITORY_TWIN_LEAD`
- Project: `cth-agents` (slug `cth-agents-m4-gr`)

Never print the value in logs, PRs, or chat.