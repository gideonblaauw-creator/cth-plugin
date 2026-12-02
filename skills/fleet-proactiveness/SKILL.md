---
name: fleet-proactiveness
description: >
  Defines the CleantechHUB fleet proactiveness layer — weekday desk sweeps, ready-to-approve
  outputs, stale escalation, Orchestrator digest, and token guards. Use when: fleet sweep,
  proactive desk, daily digest, stale nudge, #cth-ops-approvals, ready-to-approve, GO batch.
  Do not use when: live routine creation, sends, merges, or deploys without Gideon GO.
license: MIT
metadata:
  version: "0.1.0"
  category: infrastructure
  owner: Gideon Blaauw
  adopted: "2026-12-02"
---

# Fleet proactiveness

This skill defines how Grok Bot desks act **before** Gideon asks. It adds outbound discipline without breaking HITL. Roster IDs live in `FLEET_REGISTRY.yaml`. Harness rules still apply (`skills/harness/SKILL.md`).

**Status:** playbook only. **No routine is live** until Gideon GO on `docs/fleet-proactiveness-rollout.md`.

## Purpose

Gideon said the fleet is ~80% ready. The gap is **proactiveness**. Each desk must surface the next 1–3 concrete steps as **ready-to-approve** artifacts. The desk stays quiet when nothing is actionable.

## Desk sweep

1. Run **one** scheduled sweep per **active** desk bot (`type: desk` or `isolated_desk`, `status: active` in `FLEET_REGISTRY.yaml`).
2. Schedule: **weekdays ~07:30 America/Bogota** (one cron per desk).
3. Use a **fresh small context**. Do not continue a long desk chat. Cap reads per sweep (see Token guard).
4. Read only this desk's scope:
   - Desk **tracked tasks** and handover note (15 lines or fewer).
   - **Notion Action** rows owned by this desk.
   - **Inbox** or **calendar** items that match this desk's `tools_whitelist` (via the owning Workbench pattern, read-only).
5. Pick the next **1–3 concrete steps**. Each step must map to a ready-to-approve output (next section).
6. If nothing is actionable, **end the sweep with no message** to Gideon.

**Excluded desks (no sweep):** Odoo-linked workstreams (**Budget · Desks**, **Sunco**), **Datalab**, **Nexus / Origo / · Desks** (Origo stalled). Do not read another client's data (client Chinese walls).

## Ready-to-approve output

Every proposed step must reach a state Gideon can approve in **one tap**. Allowed shapes:

| Shape | Rules |
|---|---|
| Draft email / message card | Never sent. HITL send stays on Gmail or WhatsApp Workbench. |
| Hands ticket | `model: composer-2.5`, `fast: false`. Full seven-field contract per `tickets/TEMPLATE.md`. |
| GO button / widget | Inline SendToUser widget per `HARNESS.md` (22 Nov 2026). One decision per widget. |

**Forbidden:** status-only notes, process narration, or "consider doing X" without an attached draft, ticket, or widget.

Draft cards that already expose Send stay on the card. Do not stack a duplicate GO widget on the same card.

## Stale rule

1. Track **last movement** on each open item (task, Notion row, draft, or Hands bc-id).
2. If an item has **no movement for 3+ calendar days**, the desk prepares a **stale nudge** as a ready-to-approve output (draft, ticket, or GO widget).
3. If the **same item** is stale again after a prior nudge, **escalate to Orchestrator** (`5dc64ea4`). Orchestrator batches the item into the daily digest. Do not ping Gideon twice for the same stale item in one day.

## Daily digest

1. **Orchestrator** runs **one** digest per weekday after desk sweeps (target **~08:15 America/Bogota**).
2. The digest lists **open GO asks** across the fleet (widgets not yet picked, drafts awaiting send GO, Hands awaiting merge GO).
3. Orchestrator posts the digest to Slack **`#cth-ops-approvals`**. That channel is the **single HITL surface** for fleet approvals (25 Nov 2026 rule).
4. Posting the digest is **HITL**. Slack · Workbench sends only after Gideon GO on the digest post.
5. Gideon still receives actionable widgets in Grok Bot. The digest is a **backup queue**, not a second approval path.

## Token guard

1. Sweeps are **short**. Target **≤ 5 Grok turns** and **≤ 25k context tokens** per sweep (Tier 1a desk caps in `FLEET_REGISTRY.yaml`).
2. Set an explicit **read budget** on every sweep: **≤ 15 files** or **≤ 200 KB** total reads, whichever is stricter.
3. **Orchestrator** caps **Hands launches at ~40 per fleet per day** across all desks. Desk sweeps ticket Hands only when a step needs craft. Prefer draft cards and GO widgets when craft is not needed.
4. **No duplicate Hands launches.** Check open bc-ids before ticketing. Reuse an open job when the `done-when` still matches.
5. Desk sweeps do **not** launch Flash, Sonnet, or Opus as Hands. Cloud Hands stay `composer-2.5` / `fast: false` (`skills/hands-model-routing/SKILL.md`).

## Hard limits

These rules override sweep enthusiasm:

1. **HITL before** send, post, pay, merge, deploy, DNS change, credential paste, production restart, or delete. Agent self-approval **never** counts.
2. **Client Chinese walls:** a sweep reads only its desk's isolation scope (`isolation.kind` in `FLEET_REGISTRY.yaml`). Client desks never read another client's Archive path, Gmail label, or Monday board.
3. **Secrets never appear** in sweep output, tickets, drafts, or Slack digest text.
4. **Odoo halted:** no sweep touches Odoo connectors (Budget, Sunco, Odoo · Workbench workflows).
5. **Origo stalled:** no sweep for Datalab or Nexus / Origo desks until Gideon re-opens the workstream.

## Workflow (per sweep)

1. **Open** — Load handover note and task list only.
2. **Read** — Pull Notion Actions, inbox/calendar slices, and tracker deltas within read budget.
3. **Select** — Choose 0–3 steps. Drop duplicates already in today's digest.
4. **Prepare** — Build ready-to-approve artifacts. Ticket Hands only when needed.
5. **Present** — Send Gideon widgets and draft cards. If zero steps, stop silent.
6. **Log** — Write sweep receipt to desk tracked tasks (counts, bc-ids, no secrets).

Done when: every surfaced step has a draft, ticket, or GO widget, or the sweep logged silence.

## Do not use when

- You need to **create or enable** a Grok routine → use Infra + Autopilot with Gideon GO (`docs/fleet-proactiveness-rollout.md` routine list).
- You want **reactive** work only → default desk chat, no sweep playbook.

## Related skills

| Skill | When instead |
|---|---|
| `harness` | Ticket shape, Hands boundary, token protocol |
| `hands-model-routing` | Model and `fast:false` launch params |
| `inbox-comms` | Inbox Desk channel rules and Gmail HITL |
| `infrastructure-comms` | Infra, Autopilot, n8n, Slack wiring |

## References

- `FLEET_REGISTRY.yaml` — desk IDs, tiers, tools, isolation
- `docs/fleet-proactiveness-rollout.md` — waves, risks, routine drafts (**NOT LIVE**)
- `PROTOCOLS.md` — fleet-wide HITL and tier caps
- `HARNESS.md` — GO / NO GO inline buttons
- `skills/harness/references/hands-ticket-hard.md` — Desks → Hands lock