# ON-55 · P6-2 — Headless Hands and channel workbenches GO card gap

**Ticket:** NL-B ON-55 · Control Tower · Infra (c656afb9) · MAKER  
**Date:** 2026-12-08  
**Notion row:** P6-2 [POR CONFIRMAR — Notion Control Tower board not in this repo]  
**Author:** Cursor Cloud Hands (night lane MAKER)  
**Status:** Design note only. No skill edits. No PR.

---

## 1. Purpose

This note records a protocol gap. Some agents cannot show Gideon clickable GO / NO GO widgets. The harness still requires widgets for HITL. This note proposes a bridge.

---

## 2. Inputs read

| Input | Result |
|---|---|
| `skills/go-no-go-buttons/SKILL.md` | **BLOCKED:** file not in repo. Profiles cite `go-no-go-buttons skill` in fleet snapshots [inference: skill planned, not shipped]. |
| `skills/desks-workbenches-hands-tickets/SKILL.md` | Read |
| `git grep -il "GO / NO GO"` (max +3 extra) | `HARNESS.md`, `PROTOCOLS.md`, `AGENTS.md` |

---

## 3. Problem (with evidence)

### 3.1 Rule: every HITL ask needs a widget

**source:** `HARNESS.md` lines 79–82:

> When an Orchestrator, desk, workbench, tool or bot needs a GO or NO GO … it MUST ask with the harness's inline button or widget (Grok Bot: SendToUser `type: widget`) … Do not ask in prose only.

**source:** `PROTOCOLS.md` lines 79–81: same lock for merge, deploy, send, post, pay, DNS, credentials, production restart.

**source:** `AGENTS.md` lines 33–36: Cursor projects repeat the rule.

**source:** `skills/desks-workbenches-hands-tickets/SKILL.md` line 25: desks and workbenches use inline widget buttons for GO / NO GO to Gideon.

### 3.2 Gap A — Cursor Cloud Hands is headless

**source:** `skills/harness/SKILL.md` lines 76–77, 107:

- Cloud Hands **writes files**. It is **not** a Desk or Workbench.
- Gideon does **not** open Cloud Hands for strategy.
- Table row: Cloud Hands → "Write the file" → Gideon opens it? **No — ticket only.**

**inference:** Cursor Cloud Hands runs on `cursor.com/agents` without Grok SendToUser. A running Hands job cannot render a widget in Gideon's Grok thread.

**inference:** When Hands hits HITL (merge, send, deploy), it violates the letter of the widget rule if it only comments in the agent transcript or PR text.

### 3.3 Gap B — channel workbenches are not Gideon's primary chat

**source:** `docs/fleet/activation/profile-snapshot-2026-11-25T1700.json` (LinkedIn · Workbench, ~line 340):

> Gideon talks to Socials, **not here**, unless a send is mid-flight. HITL before post/DM.

**source:** same file (WhatsApp · Workbench, ~line 460):

> Reports to Orchestrator … Desks request pulls and sends **here**.

**source:** `skills/desks-workbenches-hands-tickets/SKILL.md` lines 70–73: all WhatsApp I/O goes through the WhatsApp agent; desks and Hands never touch WhatsApp directly.

**inference:** LinkedIn and WhatsApp workbench threads are often **not** the thread where Gideon sits. A widget in the workbench chat does not reach Gideon. Prose HITL in those threads is also a miss.

### 3.4 Existing partial relief (not enough alone)

**source:** `HARNESS.md` lines 85–86: when a desk needs relay, the desk sends the Orchestrator the exact one-line question and options; the Orchestrator shows the widget.

**source:** `skills/fleet-proactiveness/SKILL.md` lines 60–66: Orchestrator digest lists open GO asks; `#cth-ops-approvals` is a backup queue (playbook **not live** until Gideon GO on rollout).

**source:** `PROTOCOLS.md` line 177: night routines skip approval steps and list skips in the morning report.

**inference:** Relay and digest exist as ideas. There is no **required file format** or **17:00 batch rule** in repo text for P6-2 [POR CONFIRMAR on exact Notion wording].

---

## 4. Constraint: no questions after 17:00

**source (partial):** Night ticket REPORT says open questions are answered at Gideon's **17:00 walkthrough**, not during night runs.

**source (partial):** `PROTOCOLS.md` line 177 — unattended flows must not block on live approval; they defer and report.

**inference:** The fix must **queue** decisions for the walkthrough. It must not ping Gideon with new prose questions after 17:00 America/Bogota [POR CONFIRMAR: exact timezone lock in Notion P6-2].

Any option that spams Grok or Slack after 17:00 fails this constraint.

---

## 5. Options

### Option 1 — Hands writes a structured decision file; owning desk/Orchestrator renders the widget

**Flow:**

1. Hands finishes craft. It needs GO for merge, send, or similar.
2. Hands appends one YAML or JSON record to a fixed VPS path, e.g. `/opt/claude-files/state/hitl-decisions/pending.jsonl` [path POR CONFIRMAR].
3. Hands sets ticket state `blocked:hitl` and stops. It does not merge or send.
4. The **owning desk** or **Orchestrator** (in Gideon's chat) reads new records. It sends preview text plus a SendToUser widget per `HARNESS.md`.
5. On pick, desk writes `resolved` with widget id and quoted pick. Hands or a follow-up job continues.

| Pros | Cons |
|---|---|
| Matches maker ≠ checker (`PROTOCOLS.md` §2.2) | Needs a VPS write from Hands Lane B or a repo file + sync |
| Reuses `HARNESS.md` relay pattern (lines 85–86) | Desk must poll or get ping; another moving part |
| No new SaaS | `go-no-go-buttons` skill still missing; schema lives in infra doc until skill ships |

### Option 2 — Shared decision queue; Orchestrator surfaces at 17:00 walkthrough

**Flow:**

1. Any headless actor (Hands, WhatsApp workbench, LinkedIn workbench, night MAKER) **only appends** to the shared queue file with the same schema as Option 1.
2. **No widget attempts** from those actors.
3. **Orchestrator** runs one **17:00 walkthrough** step [POR CONFIRMAR: routine id]. It loads all `status: pending` items.
4. Orchestrator sends **one multi-step widget** (per `HARNESS.md` line 84) or a short list plus widgets in Gideon's thread.
5. Resolved picks are written back before the next night lane.

| Pros | Cons |
|---|---|
| Fits **no questions after 17:00** | Decisions wait until walkthrough; urgent HITL needs an exception path |
| One surface for Gideon | Orchestrator must own queue hygiene (dedupe, expiry) |
| Aligns with morning skip report (`PROTOCOLS.md` line 177) | 17:00 job not defined in repo yet |

### Option 3 — n8n / Slack bridge (`#cth-ops-approvals`)

**Flow:**

1. Headless actor POSTs to n8n webhook or commits queue row.
2. n8n **`CTH-OPS · Core · notify-ops`** or Autopilot workflow posts to Slack `#cth-ops-approvals` with Block Kit **GO** / **NO GO** buttons.
3. Button click writes resolution to VPS queue and optionally pings Orchestrator.

| Pros | Cons |
|---|---|
| `skills/fleet-proactiveness/SKILL.md` already names `#cth-ops-approvals` | Fleet proactiveness playbook is **NOT LIVE** (skill line 20) |
| Works when Gideon is not in Grok | Slack approval is a **second path** unless Grok widget remains canonical (`fleet-proactiveness` line 66: digest is backup, not duplicate) |
| Autopilot owns n8n (`profile-snapshot` Autopilot workbench) | New workflow needs Gideon GO; HITL before activate |

---

## 6. Recommendation

**Recommend Option 2 as primary, with Option 1 as the write path.**

Reasoning:

1. **source:** `HARNESS.md` line 85–86 already centralizes widgets on Orchestrator for relay.
2. **source:** `skills/harness/SKILL.md` line 107 — Gideon's open chat is Orchestrator / desks, not Hands or channel workbenches.
3. **Night constraint:** batching at **17:00 walkthrough** avoids after-hours prose pings (`PROTOCOLS.md` line 177 spirit).
4. **Option 3** should stay a **later backup** only, per `skills/fleet-proactiveness/SKILL.md` line 66 (Grok widget canonical; Slack is backup). Wire Option 3 only after Option 2 runs one week clean [inference].

**Minimum schema** for each queue row (YAML one document per line or JSONL):

```yaml
id: "hitl-2026-12-08-on55-merge"
created_at: "2026-12-08T23:45:00Z"
source: { kind: hands, bc_id: "bc-…", desk: "Control Tower · Infra" }
blocked_action: merge  # merge | deploy | send | post | pay | dns | credential | other
one_line_prompt: "Merge PR #NNN to main for on55 GO card gap doc only?"
options: [GO, "NO GO"]
preview: { type: url, value: "https://github.com/…/pull/NNN" }
status: pending  # pending | resolved | expired
resolved: null  # { pick: GO, widget_message_id: "…", at: "…" }
```

---

## 7. Proposed protocol text change (diff for a future PR — not applied tonight)

Target file: `HARNESS.md` § "GO / NO GO decisions: inline buttons"

```diff
 6. A widget pick is Gideon's own words. Quote the picked value and the widget or message id in the ticket or log. Treat a dismissed widget as NO GO. Do not ask again.
 7. Draft cards (email, X, WhatsApp) that already have their own Send button do not need an extra widget.
+8. **Headless actors (Cursor Cloud Hands, OpenCode Hands, channel workbenches when Gideon is not in that chat)** MUST NOT ask Gideon for GO / NO GO in prose inside their own transcript or channel thread.
+9. Those actors MUST append a row to the shared HITL queue on VPS Archive (`/opt/claude-files/state/hitl-decisions/` [path POR CONFIRMAR]) with `one_line_prompt`, `options`, `preview`, and `blocked_action`. Then they stop.
+10. **Orchestrator** (or the owning desk in Gideon's open thread) is the only actor that shows SendToUser widgets for queued items. Use one widget per decision, or one stepped widget for several (rule 4).
+11. **Walkthrough batch (17:00 America/Bogota [POR CONFIRMAR]):** Orchestrator surfaces all `pending` queue items in Gideon's thread. Do not open new HITL prose questions after that window until the next walkthrough, except blocker escalation per `skills/desks-workbenches-hands-tickets/SKILL.md` Blocker escalation.
+12. Night and unattended jobs that need GO follow `PROTOCOLS.md` §7.7: skip the gated step, finish the rest, list skipped steps in the morning report, and leave queue rows `pending` for walkthrough.
```

Optional cross-reference in `skills/desks-workbenches-hands-tickets/SKILL.md` (future PR): add one bullet under "What the agent keeps" — "Surface queued HITL from Hands in Gideon's thread via widget."

---

## 8. Open questions for Gideon (17:00 walkthrough)

1. Confirm Notion **P6-2** exact title and the **17:00** timezone rule.
2. Approve VPS queue path and whether Lane A (`cth-plugin` file) or Lane B only.
3. GO to create `skills/go-no-go-buttons/SKILL.md` from this schema, or keep queue spec in Infra docs only.
4. GO to implement Option 3 Slack buttons, or keep Slack as backup per fleet-proactiveness.
5. Urgent HITL outside walkthrough: allow Orchestrator ad-hoc widget, or always wait?

---

## 9. Claims ledger

| Claim | Label |
|---|---|
| Widget required for HITL | source — `HARNESS.md` 79–82 |
| Hands not a Gideon chat | source — `skills/harness/SKILL.md` 76–77, 107 |
| LinkedIn / WhatsApp not primary Gideon chats | source — profile snapshot + desks-workbenches WhatsApp HARD |
| `go-no-go-buttons` skill missing | source — glob empty; profiles reference it |
| Hands cannot emit SendToUser | inference |
| 17:00 batch matches night lane intent | inference + ticket REPORT; Notion row POR CONFIRMAR |

---

*Awaiting Gideon's approval on protocol change — design note only.*