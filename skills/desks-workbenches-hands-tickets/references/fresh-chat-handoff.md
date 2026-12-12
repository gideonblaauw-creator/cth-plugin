# FRESH-CHAT HANDOFF protocol

**Status:** Gideon GO **3 Dec 2026 13:52 COT** — docs only; no auto-launch or routine creation from this file.

**Who:** Long-running **Desks**, **Workbenches**, and **Orchestrator** chats on Grok Bot (Tier 0–1).

**Related:** `skills/harness/SKILL.md` § Fresh context per task; `docs/rollout/2026-11-25-fresh-context-per-task.md`; `PROTOCOLS.md` §2.9; fill-in template `tickets/HANDOFF_TEMPLATE.md`.

---

## Why (token cost)

Per **relayed** claims from the vartekx article *Grok Bot Token Usage* (not verified in this repo):

1. **Every agent-to-agent message counts** toward Grok usage.
2. **Every reply re-reads the full chat history** (cached-prompt churn on long threads).

Fleet baseline (25 Nov 2026 usage review): Grok cached-prompt re-reads were ≈**92.6%** of Grok tokens on long desk chats. Fresh-chat handoff is the controlled move to a **new agent instance** bootstrapped only from a short handoff note, not from replayed transcript.

---

## When to hand off (proposals — tune with audit data)

Any **one** of these may trigger drafting a handoff note; **Gideon GO** still gates creating the fresh agent and retiring the old chat.

| Signal | Proposed threshold | Notes |
| :--- | :--- | :--- |
| **Chat age** | **Proposal:** >**14** calendar days (Tier 0 Orchestrator, Tier 1 Desks); >**21** days (Tier 2 Workbenches) | Long-lived strategy threads. |
| **Turn count** | **Proposal:** >**40** user-visible turns | Aligns with harness desk thread cap proxy. |
| **Summaries / compaction** | **Proposal:** ≥**3** context-compaction or summary events in one thread | Each summary still re-embeds prior bulk. |
| **Transcript size** | **Proposal:** estimated >**80k** tokens in thread, or registry `clone_and_reset_at_tokens` (**80k**) approach | See `FLEET_REGISTRY.yaml` Tier 1 `clone_and_reset`. |
| **Re-read cost** | **Proposal:** weekly audit flags cached-prompt share above fleet target; or **>5** full context re-fetches for the same files in one session | Report-only audits: `docs/fleet/activation/weekly-audit-runbook.md`. |
| **Work pattern** | Open items span **>2** unrelated deliverables, or fix-loop on one PR exceeded **3** follow-ups | Fresh ticket per `skills/harness/SKILL.md` § Fresh context per task. |

---

## Steps (mandatory order)

1. **Draft** — Outgoing agent (or desk) fills `tickets/HANDOFF_TEMPLATE.md` (≤300 words). Store on VPS Archive: `/opt/claude-files/state/<desk-slug>.md` and/or the active ticket.
2. **Checker review** — A **different** agent (Control Tower · Infra, or desk checker) verifies: no secrets, paths/ids accurate, open items complete, standing locks listed. Maker ≠ checker (`PROTOCOLS.md` §2.2).
3. **Gideon GO (create)** — Inline **GO / NO GO** widget (`HARNESS.md`). **No fresh Grok agent** without this GO **per agent** being replaced.
4. **Create fresh agent** — New chat/agent with **only**: handoff note, linked ticket paths, and explicit `read-budget`. Do not paste full old transcript.
5. **Verify** — Fresh agent restates goal, done-definition, open items, and carry-over checklist (below) in one short reply; Orchestrator or desk confirms before work continues.
6. **Retire or hide old chat** — **Only after a separate Gideon GO** for that specific old thread. Until then, old chat is read-only reference; no new work posted there.

**Orchestrator** coordinates multi-desk waves; each desk GO is still **per agent**.

---

## Carry-over checklist (by name)

Tick what the fresh agent must reload; copy **names and paths only**.

- [ ] **Saved memories** — list memory titles / slugs (monthly hygiene: `PROTOCOLS.md` §7.9).
- [ ] **Routines** — routine names on the owning desk (do not enable new routines here).
- [ ] **Skills** — `skills/<name>/SKILL.md` and desk comms stubs used lately.
- [ ] **VPS state** — `/opt/claude-files/state/<desk-slug>.md`, active ticket under `/opt/claude-files/Projects/…`.
- [ ] **Open Hands jobs** — bc-ids, PR URLs, branches (ready-ping fields).
- [ ] **Cursor Project** — desk slug / `cursor_project` from `docs/cursor-projects.md`.
- [ ] **Standing rules** — corrections saved under PROTOCOLS §7.1 / desk voice skills.
- [ ] **Routine logs** — persistent log file paths (not `dist/`, `build/`, `out/`, `.cache`).
- [ ] **Infisical** — project / environment / **key names** only (`skills/infisical/SKILL.md`).
- [ ] **Channel accounts** — connector or bench names (Mail, WhatsApp agent, Socials benches).

---

## Anti-patterns

- Bootstrapping a fresh agent by dumping the old transcript.
- Retiring the old chat without Gideon GO.
- Handoff notes with API keys, tokens, or pasted credentials.
- Using handoff to spawn **new** routines or Grok agents from Hands (protocol docs only).

---

## Grok Bot profile (off-repo)

No `grok-bot` skill lives in `cth-plugin`. Profile adoption text: `docs/proposals/grok-bot-fresh-chat-handoff.md`.