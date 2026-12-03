# Usage brake routine (Grok Bot weekly meter)

**Status:** SPEC ONLY — **not live**. Routine creation waits on a **second Gideon GO** after this spec merges (Gideon GO 3 Dec 2026 13:52 COT for the spec itself).

**Owner (proposed):** Control Tower · Infra (`c656afb9`) — same control plane as the Monday token audit.

**Related:** [`PROTOCOLS.md`](../../PROTOCOLS.md) §2.4, §4; [`docs/fleet/activation/weekly-audit-runbook.md`](../fleet/activation/weekly-audit-runbook.md); [`skills/fleet-proactiveness/SKILL.md`](../../skills/fleet-proactiveness/SKILL.md) (`#cth-ops-approvals`).

---

## 1. Purpose

When Grok Bot weekly token use approaches the billing-period cap, the fleet should **slow non-essential automation** without breaking inbox triage, monitoring, or HITL. This routine **reads the meter**, **proposes** low-usage mode, and **logs** pauses. It never auto-pauses.

**Background (as relayed from vartekx, “GrokBot Token Usage”):**

- Every agent-to-agent message counts toward usage.
- Every reply re-reads the whole chat history.

Treat those claims as operational risk drivers for low-usage mode (short threads, no group-chat chatter, results-only outputs), not as audited facts in this repo.

---

## 2. Schedule (proposed)

| Field | Value |
| :--- | :--- |
| Cadence | **Weekly, Wednesday** |
| Time | **09:00** `America/Bogota` |
| Rationale | Mid-week check after Monday audit (`07:00`) and weekday desk sweeps (`~07:30`); leaves time to brake before weekend carry-over. Gideon may retime on GO. |
| Mode | Read meter + compare threshold; **silent** if below threshold |

**Runtime (proposed):** Grok Bot **routine** on the **shared bot computer**. That environment **cannot write VPS paths** (`/opt/claude-files/…`). All durable state for this routine lives under **`/workspace/usage-brake/`** on the bot computer.

**Persistence:** `/workspace` survives box refreshes **except** folders named `dist`, `build`, `out`, `coverage`, `target`, or dot-caches (e.g. `.cache`). Do **not** put usage-brake state under those names.

**First run (after build GO):** On the first live run after implementation GO, the routine **creates** `essential.yaml`, `paused.jsonl`, and `README.md` if missing (seed ESSENTIAL from §5 starter YAML).

**VPS mirror (optional):** A separate **Cloud Hands** step may copy `essential.yaml` and `paused.jsonl` to the VPS Archive **for record only** (e.g. `/opt/claude-files/state/usage-brake-mirror/`). The routine **never** reads or writes VPS copies; only bot-computer files are SoT.

**Not in scope for this spec:** n8n trigger wiring, agent launches, profile edits, or VPS mirror automation without a separate GO.

---

## 3. Meter read (≥ 80% only)

1. Read the **weekly Grok Bot usage meter** (billing-period utilization as a percentage of cap). Exact UI or API is **not** defined in `cth-plugin`; see [`docs/proposals/grok-bot-usage-meter-read.md`](../proposals/grok-bot-usage-meter-read.md) for text to graft into the Grok Bot skill when that skill exists on GitHub/VPS.
2. If utilization **&lt; 80%**: **end the run with no message** (no Slack, no widget, no log line beyond optional append to `/workspace/usage-brake/README.md` per PROTOCOLS §7.8).
3. If utilization **≥ 80%**: continue to §4.

---

## 4. Low-usage mode (proposal only until GO)

**Low-usage mode** means, for the period until usage resets or Gideon ends the mode:

| Behavior | Rule |
| :--- | :--- |
| Routines | Pause **non-essential** scheduled routines (no delete; pause only). |
| Group chats | **No replies** unless **@mentioned**. |
| Messages | **Results-only** — deliverable, decision, or artifact pointer. **No** progress notes, status narration, or “still working” pings. |
| Hands | No **new** non-essential Hands launches; ESSENTIAL and open in-flight jobs per desk judgment still allowed. Orchestrator **~40/day** cap unchanged ([`PROTOCOLS.md`](../../PROTOCOLS.md) §2.7). |
| Auto-pause | **Forbidden** without Gideon GO on the proposal widget. |

Present **one** HITL surface:

- **Primary:** inline **GO / NO GO** widget to Gideon (SendToUser), per [`HARNESS.md`](../../HARNESS.md).
- **Secondary / backup queue:** post the same proposal to Slack **`#cth-ops-approvals`** only **after** Gideon GO on posting (standing HITL rule; [`skills/fleet-proactiveness/SKILL.md`](../../skills/fleet-proactiveness/SKILL.md)).

Widget copy (minimum):

- Current meter % and period end (if known).
- Count of routines that **would** be paused (exclude ESSENTIAL).
- Pointer to ESSENTIAL list file (§5).
- **GO** = enter low-usage mode and pause listed routines. **NO GO** = no pauses; routine ends.

**On GO:** pause each non-essential routine; append one record per pause to the paused-list file (§6). **On NO GO or expiry (~30 min, PROTOCOLS §7.7):** no pauses.

---

## 5. ESSENTIAL list (never paused)

Gideon must **confirm or edit** this starter list before the routine goes live. Until then, treat it as **PLACEHOLDER**.

**Canonical path (bot computer SoT):** `/workspace/usage-brake/essential.yaml`

```yaml
# PLACEHOLDER — Gideon confirm before live routine (GO 3 Dec 2026 spec)
version: "0.1.0-draft"
confirmed_by_gideon: false
routines:
  - name: "Inbox triage (Gmail / WhatsApp workbenches)"
    id: "PLACEHOLDER_ROUTINE_ID"
    owner_bot: "PLACEHOLDER_WORKBENCH_ID"
    reason: "Time-sensitive inbound"
  - name: "Monitoring and Doctor_Bot alerts"
    id: "PLACEHOLDER_ROUTINE_ID"
    owner_bot: "PLACEHOLDER_BOT_ID"
    reason: "Production health"
  - name: "HITL approvals surface (#cth-ops-approvals)"
    id: "PLACEHOLDER_ROUTINE_ID"
    owner_bot: "5dc64ea4"  # Orchestrator digest — confirm
    reason: "Approvals must not stall"
  - name: "Weekly token audit (report-only)"
    id: "PLACEHOLDER_ROUTINE_ID"
    owner_bot: "c656afb9"
    reason: "Governance visibility"
  - name: "Usage brake (this routine, when live)"
    id: "PLACEHOLDER_ROUTINE_ID"
    owner_bot: "c656afb9"
    reason: "Must read meter to exit brake"
```

Add rows via PR to `cth-plugin` (spec starter) or HITL-approved edit to `/workspace/usage-brake/essential.yaml` on the bot computer after Gideon confirms the file.

---

## 6. Paused-list log

**Path (bot computer SoT):** `/workspace/usage-brake/paused.jsonl` (append-only JSON Lines).

Each line when a routine is paused on GO:

```json
{
  "paused_at": "2026-12-03T14:00:00-05:00",
  "routine_name": "example-desk-sweep",
  "routine_id": "uuid-or-n8n-id",
  "owner_bot": "agent-uuid",
  "meter_pct": 82.5,
  "approved_by": "gideon-hitl-go"
}
```

On **restore** (§7), append a companion line to the same file with `"event": "restored"`, plus `restored_at` and `approved_by` (pause lines use `"event": "paused"` or omit `event` defaulting to paused).

Do not store secrets, tokens, or full chat exports in this file.

---

## 7. Restore after usage reset

1. When the meter shows utilization **below 80%** after a period in low-usage mode **or** on billing reset, the routine prepares a **restore proposal** (list of pauses from paused-list not yet restored).
2. **Restore only on Gideon GO** via the same widget pattern (and optional `#cth-ops-approvals` post after GO on post).
3. Un-pause routines one-by-one or in batch per Gideon's choice on the widget; log each restore.
4. If still ≥ 80% at restore check, **do not** propose restore; stay in low-usage mode.

---

## 8. Routine run log

Per [`PROTOCOLS.md`](../../PROTOCOLS.md) §7.8, append one line per run to **`/workspace/usage-brake/README.md`** (optional run log; may include a short header explaining the folder). Each line: date, meter %, action (`silent` | `proposed-brake` | `proposed-restore` | `paused-n` | `restored-n`), failures. The platform keeps only the last 20 run lines in routine logs where that cap applies; mirror to VPS via optional Hands if a longer archive is needed.

---

## 9. Change control and implementation gate

| Step | Who | Action |
| :--- | :--- | :--- |
| 1 | Cloud Hands | This spec PR (**draft**; spec only). |
| 2 | Gideon | GO on spec → merge. |
| 3 | Infrastructure | **Build GO** — create Grok Bot routine on shared bot computer from §10 prompt (not n8n on VPS for state). |
| 4 | Gideon | Confirm `/workspace/usage-brake/essential.yaml` (flip `confirmed_by_gideon`; file created on first run if missing). |
| 5 | Control Tower | Enable Wednesday schedule; HITL on first live post to `#cth-ops-approvals`. |

No Hands job in this spec may merge profiles, edit `FLEET_REGISTRY.yaml` enforcement flags, or wire auto-pause.

---

## 10. Draft routine prompt (not deployed)

Copy below is the proposed agent instruction block when Infrastructure wires the routine (after implementation GO):

```text
You are Control Tower · Infra running the USAGE BRAKE weekly check (spec: docs/specs/usage-brake-routine.md). You run on the shared Grok Bot computer — do not read or write VPS paths for usage-brake state.

STATE (bot computer SoT): /workspace/usage-brake/
  - essential.yaml — ESSENTIAL routines (never paused)
  - paused.jsonl — append-only pause/restore log
  - README.md — optional per-run log lines
Create the folder and seed files on first run after build GO if missing. /workspace persists across box refreshes except dist, build, out, coverage, target, and dot-caches.

SCHEDULE CONTEXT: Wednesday 09:00 America/Bogota (confirm live schedule with Infrastructure).

1. Read the Grok Bot weekly usage meter (billing-period % of cap) using the approved method in the Grok Bot skill proposal (docs/proposals/grok-bot-usage-meter-read.md). Do not paste API keys or billing screens into group chat.

2. If utilization < 80%: exit silently. Optional: one line in /workspace/usage-brake/README.md with action=silent.

3. If utilization >= 80%:
   a. Load /workspace/usage-brake/essential.yaml. Never pause ESSENTIAL rows.
   b. Build the list of pausable non-essential routines (names, ids, owner bots) from the fleet routine registry — read-only.
   c. Send Gideon one SendToUser GO/NO GO widget: enter low-usage mode and pause the listed routines. Include meter %, period end if known, count to pause, path /workspace/usage-brake/essential.yaml.
   d. Do NOT pause anything until Gideon taps GO. NO GO or ~30m expiry: no pauses.
   e. On GO: pause each routine; append JSONL lines to /workspace/usage-brake/paused.jsonl (event paused, name, id, owner_bot, time, meter_pct).
   f. Enforce low-usage messaging rules fleet-wide only after GO: no non-@mention group replies; results-only bot messages; no progress notes.

4. When meter < 80% after a brake period or on reset: propose restore with a GO widget listing pauses not yet restored. Restore only on GO; append restore lines to paused.jsonl.

5. HITL approvals for posting to Slack #cth-ops-approvals: draft only until Gideon GO on the post (fleet-proactiveness rule).

6. No auto-pause, no billing changes, no credential handling. Optional: ticket Cloud Hands to mirror essential.yaml and paused.jsonl to VPS Archive record-only — routine must not depend on that mirror.

Remember (relayed vartekx / GrokBot Token Usage): agent-to-agent messages count; replies re-read full history — prefer short threads while in low-usage mode.
```

---

*Spec authored 3 Dec 2026. Enforcement alignment: `PROTOCOLS.md` report-only fleet posture remains until separate GO for auto enforcement.*