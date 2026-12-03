# Routine schedule → event-trigger audit (read-only)

**Date:** 3 Dec 2026  
**Approver context:** Gideon GO, 3 Dec 2026 13:37 COT — **proposal only**; change, pause, or delete **nothing** from this doc.  
**Scope:** Grok Bot fleet routines (Control Tower · Infra, Orchestrator, Inbox, Meetings, Legal, Budget, Travel) plus **NEW-ROUTINE** trigger proposals where a desk has zero schedules.  
**Inventory update:** 3 Dec 2026 (late) — Meetings / Legal / Budget / Travel desk reports received.

## Legend

| Verdict | Meaning |
| :--- | :--- |
| **CONVERT** | Schedule is a poor fit; native or `event_source` trigger should replace most timed runs. |
| **CONVERT-PARTIAL** | Hybrid: keep one scheduled digest/check; add trigger for the reactive work. |
| **KEEP-SCHEDULE** | Wall-clock or batch digest is the product; triggering would not save meaningful tokens or would miss the intent. |
| **RETIRE-CANDIDATE** | Paused, one-off, or redundant; do not invest in triggers until owner confirms delete. |

**Token estimates** below are **rough** (±30%): one “wake” = one agent run billed for that routine. Weeks assume **America/Bogota** and current enabled cadence unless noted.

---

## Summary table

| Routine | Owner desk | Schedule (COT) | Verdict | Proposed trigger + filter (sketch) | Est. weekly wakes saved |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Monthly SecureCheck | Infra | 1st 08:00 | KEEP-SCHEDULE | — | 0 |
| Granola → meetings DB daily sync | Infra | weekdays 19:00 | CONVERT-PARTIAL | `event_source` poll Granola meetings `updated_since` last sync; **keep** 19:00 catch-up if poll misses | ~3–4 (of 5) |
| Infra builds tracker → Orchestrator | Infra | weekdays 09:00 & 17:00 | CONVERT-PARTIAL | GitHub `workflow_run` / `check_run` on org repos `conclusion=failure` + success on default branch; **keep** Fri 17:00 rollup | ~8–12 (of 10) |
| Fleet redesign status (25 Nov) | Infra | paused one-off | RETIRE-CANDIDATE | — | ~0 |
| Fleet weekly audit (report-only) | Infra | Mon 07:00 | KEEP-SCHEDULE | — | 0 |
| Infra proactiveness sweep | Infra | weekdays 07:30 | CONVERT-PARTIAL | Slack `#cth-ops-approvals` or `log-run` failure webhook; **keep** weekly Mon sweep | ~2–3 (of 5) |
| Monthly bot fleet review (Mon 08:00) | Infra | Mon 08:00 | KEEP-SCHEDULE | — | 0 |
| CTH Monday grant watch | Orchestrator | Mon 09:00 | KEEP-SCHEDULE | — | 0 |
| Daily Claude → VPS file push | Orchestrator | daily 02:00 | KEEP-SCHEDULE | Optional later: git push webhook to n8n (not Grok-native today) | 0 |
| Weekly Mac storage hygiene | Orchestrator | Fri 15:00 | KEEP-SCHEDULE | — | 0 |
| Weekday morning Daily Note | Orchestrator | Mon–Fri 07:00 | KEEP-SCHEDULE | — | 0 |
| Granola post-meeting summary + actions | Orchestrator | hourly :07, 08–20 Mon–Fri | **CONVERT** | `event_source` Granola: meeting `status=ended` or `ended_at` changed; debounce 5 min | **~45–55** (of ~65) |
| Gideon Daily Output 7 PM | Orchestrator | Mon–Fri 19:00 | KEEP-SCHEDULE | — | 0 |
| Careers weekly job scan | Orchestrator | Tue 09:00 | KEEP-SCHEDULE | Re-home to Careers desk; trigger N/A until desk owns it | 0 |
| Monthly fleet audit (read-only) | Orchestrator | 1st Mon 09:00 | KEEP-SCHEDULE | — | 0 |
| Orchestrator daily digest | Orchestrator | Mon–Fri 08:15 | KEEP-SCHEDULE | — | 0 |
| Nightly action lanes 22:00 queue | Orchestrator | Sun–Thu 22:00 | KEEP-SCHEDULE | — | 0 |
| Nightly action lanes 06:30 close-out | Orchestrator | Mon–Fri 06:30 | KEEP-SCHEDULE | — | 0 |
| Morning inbox dashboard | Inbox | weekdays 06:45 | KEEP-SCHEDULE | — | 0 |
| Inbox triage | Inbox | weekdays 07:15 | CONVERT-PARTIAL | Gmail new mail: CTH + personal `in:inbox -category:promotions` batch window 10–15 min; **keep** 07:15 primary batch | ~0–2 (may **increase** wakes if per-message; batch required) |
| Inbox desk proactiveness sweep | Inbox | weekdays 07:30 | KEEP-SCHEDULE | Dedupe after triage trigger lands; optional Slack HITL “reply ready” | ~1 overlap (of 5) |
| Close-of-week task push | Meetings | Fri 09:00 & 15:00 (±15m) | KEEP-SCHEDULE | Native trigger **no** (Notion due-date nudge is calendar product); optional ops: **one** Fri **15:00** run if 09:00 duplicate | ~1 (of 2) if single run |
| Daily chat session dump | Orchestrator | paused daily 22:00 | RETIRE-CANDIDATE | — | 0 |
| Desk 15-min chase | Orchestrator | paused 15 min 08–19 | RETIRE-CANDIDATE | Slack thread reply / Linear comment events if revived | ~150+ if enabled |
| GIZ WhatsApp nudge | Orchestrator | paused one-off | RETIRE-CANDIDATE | — | 0 |
| Datathon run 9 check | Orchestrator | paused expired | RETIRE-CANDIDATE | — | 0 |
| Fleet redesign COB report | Orchestrator | paused one-off | RETIRE-CANDIDATE | — | 0 |
| **NEW-ROUTINE** Lead reply to outreach | Inbox | — | CONVERT | Gmail CTH: `from:(outreach OR grants OR accelerator) OR label:lead` new thread; HITL before send | N/A (adds ~3–8/wk) |
| **NEW-ROUTINE** Appointment booked | Meetings | — | CONVERT-PARTIAL | `event_source` Google Calendar: new event with attendee ≠ self; Meetings brief desk | N/A (adds ~5–15/wk) |
| **NEW-ROUTINE** Meeting ended | Meetings | — | CONVERT | Granola `event_source`: `ended_at` change; **replace** Orchestrator hourly poll; single owner | ~45–55 (Orchestrator line) |
| **NEW-ROUTINE** Contract / MOU email | Legal (`4b96b1e8`, 0 routines) | — | CONVERT | Gmail CTH: `subject:(MOU OR contract OR convenio) OR has:attachment filename:pdf` + label `Legal/Review` | N/A (adds ~2–6/wk) |
| **NEW-ROUTINE** Receipt / failed payment | Budget (`9ef6acd9`, 0 routines) | — | CONVERT | Gmail: `from:(nu.com.co OR anthropic.com OR integromat.com OR make.com) (payment OR failed OR receipt OR recibo)` | N/A (adds ~2–5/wk) |
| **NEW-ROUTINE** Flight confirmation | Travel (`2599f250`, 0 routines) | — | CONVERT | Gmail: `from:(airline OR expedia OR kayak) subject:(confirmation OR itinerary OR vuelo)` | N/A (adds ~0–2/wk) |
| **NEW-ROUTINE** `cth-plugin` CI failure | Infra | — | CONVERT | GitHub `repo:gideonblaauw-creator/cth-plugin` `workflow_run` / `check_run` `conclusion=failure` | N/A (adds ~2–8/wk) |

---

## Desk inventory status (3 Dec 2026)

| Desk | Bot id | Routines reported | Notes |
| :--- | :--- | :--- | :--- |
| **Meetings** | `7ea170b4` | **1** enabled (`close-of-week-task-push`) | Post-meeting / appointment flows are **NEW-ROUTINE** proposals only (Orchestrator still runs hourly Granola poll). |
| **Legal** | `4b96b1e8` | **0** | Contract/MOU trigger → **NEW-ROUTINE** (see below). |
| **Budget** | `9ef6acd9` | **0** | Receipt / failed-payment trigger → **NEW-ROUTINE**. |
| **Travel** | `2599f250` | **0** | Flight confirmation trigger → **NEW-ROUTINE**. |

### Remaining gaps (under Meetings)

| Sub-desk | Bot id | Gap | What we need |
| :--- | :--- | :--- | :--- |
| **Calendar Workbench** | `78944169` | Routine list not received | Schedules for calendar prep/colorizer/brief jobs; whether appointment-booked poll should live here vs Meetings parent. |
| **Voice** | `46b91f1c` | Routine list not received | Any voice-note or Granola-adjacent schedules; overlap with meeting-ended `event_source`. |

Legal, Budget, and Travel are **not** inventory gaps anymore; implementation work is **net-new routine creation** on event triggers, not schedule conversion.

---

## NEW-ROUTINE and priority trigger candidates

Desks with **zero** routines (Legal, Budget, Travel) should add **one event-triggered routine each** rather than a cron placeholder. Inbox “lead reply” and Meetings “appointment / meeting ended” are also net-new unless folded into an existing desk job.

### Close-of-week task push — owner Meetings (`7ea170b4`)

| Field | Detail |
| :--- | :--- |
| Routine id | `close-of-week-task-push` |
| Schedule | Fridays 09:00 and 15:00 COT (flex ±15 min) |
| Behavior | Read open Notion CTH Tasks due ≤ today; message Gideon list of open items; silent if none; **no writes** |
| Native trigger fit | **No** — Friday cadence and human nudge timing are the product; Notion has no “due today” push in Grok native triggers. |
| Verdict | **KEEP-SCHEDULE** |
| One run enough? | **Partial optimization:** 09:00 is a morning sweep; 15:00 is pre-weekend COB. If Gideon only wants one ping, **15:00 alone** preserves intent and drops **~1 wake/week** (2 → 1). Not a trigger conversion. |
| Risk | None on HITL (read-only). Duplicate mental load if both runs fire on empty weeks (cheap: routine stays silent). |
| Wakes/week | **2** before → **1** after if consolidated to single Fri run (**~1 saved**, estimate). |

### Lead reply to outreach — owner [Inbox]

| Field | Detail |
| :--- | :--- |
| Native trigger fit | **Yes** (Gmail). |
| Proposed filter | CTH mailbox: `in:inbox (from:grants OR from:accelerator OR subject:(partnership OR collaboration OR "grant opportunity")) -from:monica* -from:nancy*`; exclude threads with label `LG/Payment`. |
| Risk | False positives on marketing; duplicate wake if triage also runs; **HITL** mandatory before any send. |
| Token estimate | **Before:** 0 dedicated wakes (covered by 07:15 triage). **After:** ~3–8 wakes/week on real leads only if split from triage; net save if triage thinned. |

### Appointment booked — owner [Meetings]

| Field | Detail |
| :--- | :--- |
| Native trigger fit | **Partial** (Calendar has no native Grok trigger → `event_source` poll). |
| Proposed filter | Poll Calendar API: `timeMin=now`, new events with external attendees or booking keywords in title/description; wake only on `etag` change set. |
| Risk | Missed bookings between polls if interval too long; noisy all-day holds; timezone COT. |
| Token estimate | Poll every 15 min during business hours ≈40 wakes/week → event diff **~5–15** wakes/week. |

### Meeting ended — owner [Meetings] (vs Orchestrator hourly Granola poll)

| Field | Detail |
| :--- | :--- |
| Type | **NEW-ROUTINE** (no Meetings cron today; Orchestrator owns `granola-post-meeting-summary-actions`) |
| Native trigger fit | **Partial** (`event_source` on Granola connector). |
| Proposed filter | `GET meetings` where `ended_at` in last 15 min and `summary_generated=false`; single debounced worker; **pause** Orchestrator hourly :07 poll on same GO. |
| Comparison to Orchestrator poll | Today Orchestrator fires **13×/day × 5 = ~65 wakes/week** even when **zero** meetings end; each run still spends tokens on “anything new?” **Event-source** wakes only on real `ended_at` transitions → est. **~10–20 wakes/week** for ~8–15 meetings (estimate). **Net ~45–55 fewer wakes** on Orchestrator line if poll retires; Meetings routine adds those ~10–20 (fleet still net negative). |
| Risk | Duplicate summaries if both Orchestrator #5 and Meetings run; missed meetings if Granola API lags (keep optional **CONVERT-PARTIAL** 20:30 catch-up sweep on one owner); **HITL** before Slack/email follow-ups. |
| Token estimate | See comparison above (estimate). |

### Contract / MOU email — owner [Legal] (`4b96b1e8`, 0 routines) — **NEW-ROUTINE**

| Field | Detail |
| :--- | :--- |
| Native trigger fit | **Yes** (Gmail). |
| Proposed filter | CTH: `(subject:(MOU OR "memorandum of understanding" OR convenio OR contract) OR filename:pdf) -label:FYI`; route label `Legal/Intake`. |
| Risk | Newsletter PDF false positives; client Chinese walls — do not auto-forward client threads without desk rules. |
| Token estimate | **~2–6** wakes/week vs hypothetical daily Legal batch (5/wk) ≈ **0–3 saved**; value is latency not tokens. |

### Receipt or failed payment — owner [Budget] (`9ef6acd9`, 0 routines) — **NEW-ROUTINE**

| Field | Detail |
| :--- | :--- |
| Native trigger fit | **Yes** (Gmail). |
| Proposed filter | `(from:nu.com.co OR from:*@anthropic.com OR from:*make.com OR from:*integromat.com) (failed OR decline OR receipt OR invoice OR payment)`; **never** auto-pay; notify Budget + HITL. |
| Risk | Missing Nu/Anthropic aliases; duplicate with Inbox triage receipt auto-archive; **do not** touch Monica/Nancy payment threads (same rule as Inbox triage). |
| Token estimate | **~2–5** wakes/week targeted vs buried in daily triage (indirect save **~0–1** full triage depth). |

### Flight confirmation — owner [Travel] (`2599f250`, 0 routines) — **NEW-ROUTINE**

| Field | Detail |
| :--- | :--- |
| Native trigger fit | **Yes** (Gmail). |
| Proposed filter | `subject:(itinerary OR confirmation OR "flight" OR vuelo) (from:airlines OR from:expedia OR from:booking.com)` on CTH + personal as configured. |
| Risk | Hotel/car noise in same filter; calendar duplicate if appointment trigger also fires. |
| Token estimate | **~0–2** wakes/week (low volume). |

### `cth-plugin` CI failure — owner [Infra]

| Field | Detail |
| :--- | :--- |
| Native trigger fit | **Yes** (GitHub). |
| Proposed filter | `repo:gideonblaauw-creator/cth-plugin` events: `workflow_run` completed `conclusion=failure` OR `check_run` completed `conclusion=failure`; ignore `workflow_dispatch` cancel. |
| Risk | Flaky CI noise; duplicate with builds tracker Orchestrator routine; branch filters needed for Dependabot noise. |
| Token estimate | **~2–8** wakes/week vs 0 today (additive unless 09:00/17:00 tracker retired partial). |

---

## Per-routine notes

### Control Tower · Infra (`c656afb9`)

#### `monthly-securecheck` — Monthly SecureCheck

| | |
| :--- | :--- |
| Schedule | 1st of month 08:00 |
| Native trigger | **No** — calendar cadence is the control. |
| Proposed | KEEP-SCHEDULE |
| Risk | N/A |
| Wakes/week | ~0.25 before → after **0 saved** |

#### `granola-meetings-db-daily-sync`

| | |
| :--- | :--- |
| Schedule | Weekdays 19:00 |
| Native trigger | **Partial** — Granola has no push; `event_source` on meeting create/update. |
| Proposed | Wake on Granola diff; optional weekday 19:00 reconciliation run only if sync lag > 24h. |
| Risk | Missed meetings if poll off-hours; DB drift without catch-up. |
| Wakes/week | **5** before → **1–2** after (~**3–4 saved**) |

#### `infra-builds-tracker-orchestrator`

| | |
| :--- | :--- |
| Schedule | Weekdays 09:00 and 17:00 |
| Native trigger | **Partial** — GitHub `workflow_run` / `check_run`. |
| Proposed | Failure/success events for registered repos; keep one scheduled rollup (e.g. Fri 17:00). |
| Risk | Event storms on monorepo; missed runs if webhook misconfigured. |
| Wakes/week | **10** before → **2–4** after (~**8–12 saved**) |

#### `fleet-redesign-status-orchestrator-25-nov`

| | |
| :--- | :--- |
| Schedule | Paused; one-off Nov 2025 |
| Verdict | RETIRE-CANDIDATE — confirm delete with Infra. |

#### `fleet-weekly-audit-report-only`

| | |
| :--- | :--- |
| Schedule | Mon 07:00 |
| Verdict | KEEP-SCHEDULE — aligns with [weekly audit runbook](../fleet/activation/weekly-audit-runbook.md). |
| Wakes/week | **1** — no conversion |

#### `weekday-desk-sweep-c656afb9-infra-proactiveness`

| | |
| :--- | :--- |
| Schedule | Weekdays 07:30 |
| Native trigger | **Partial** — reactive on ops signals. |
| Proposed | Trigger on failed `log-run` or Critical Slack in `#cth-ops-approvals`; keep Mon 07:30 for proactive scan. |
| Risk | Noisy Slack; duplicate with Orchestrator digest. |
| Wakes/week | **5** before → **2–3** after (~**2–3 saved**) |

#### `monthly-bot-fleet-review` (cron name: weekly-bot-fleet-review)

| | |
| :--- | :--- |
| Schedule | Mon 08:00 |
| Verdict | KEEP-SCHEDULE — weekly management review. |
| Wakes/week | **1** |

---

### Orchestrator (`5dc64ea4`) — enabled

#### CTH Monday grant watch (`d7f73eeb-…`)

| | |
| :--- | :--- |
| Schedule | Mon 09:00 |
| Native trigger | **No** — active web/source scan. |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | **1** |

#### Daily Claude → VPS file push (`e3c161a9-…`)

| | |
| :--- | :--- |
| Schedule | Daily 02:00 |
| Native trigger | **No** for Grok (batch archive by day boundary). |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | **7** |

#### Weekly Mac storage hygiene (`ddeb18cc-…`)

| | |
| :--- | :--- |
| Schedule | Fri 15:00 |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | **1** |

#### Weekday morning Daily Note (`04ffa616-…`)

| | |
| :--- | :--- |
| Schedule | Mon–Fri 07:00 |
| Verdict | KEEP-SCHEDULE — time-of-day product (calendar, inbox, X block). |
| Wakes/week | **5** |

#### Granola post-meeting summary + actions (`granola-post-meeting-summary-actions`)

| | |
| :--- | :--- |
| Schedule | Hourly at :07, 08–20 Mon–Fri (**13 runs/day × 5 = 65/week**) |
| Native trigger | **Partial** — **`event_source` Granola** (Orchestrator TOP candidate). |
| Proposed | `ended_at` / status transition with 5-min debounce; cap max 1 wake per meeting id. |
| Risk | **Duplicate** with Meetings desk candidate; missed if API slow (add 20:30 safety sweep **CONVERT-PARTIAL**). |
| Wakes/week | **~65** before → **~10–20** after (~**45–55 saved**) |
| HITL | Follow-up drafts only; no auto-send/post. |

#### Gideon Daily Output report 7 PM (`gideon-daily-output-report-7-pm`)

| | |
| :--- | :--- |
| Schedule | Mon–Fri 19:00 |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | **5** |

#### Careers weekly job scan (`careers-weekly-job-scan`)

| | |
| :--- | :--- |
| Schedule | Tue 09:00 |
| Verdict | KEEP-SCHEDULE until Careers desk owns; no trigger without inventory. |
| Wakes/week | **1** |

#### Monthly fleet audit read-only (`monthly-fleet-audit-read-only`)

| | |
| :--- | :--- |
| Schedule | First Mon 09:00 |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | ~**0.25** |

#### Orchestrator daily digest (`orchestrator-daily-digest-5dc64ea4`)

| | |
| :--- | :--- |
| Schedule | Mon–Fri 08:15 |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | **5** |

#### Nightly action lanes queue / close-out

| | |
| :--- | :--- |
| Schedule | 22:00 Sun–Thu queue; 06:30 Mon–Fri close-out |
| Verdict | KEEP-SCHEDULE — lane timing is operational. |
| Wakes/week | **9** combined |

---

### Orchestrator — paused

| Routine | Verdict | Note |
| :--- | :--- | :--- |
| Daily chat session dump | RETIRE-CANDIDATE | Confirm archival need before re-enable. |
| Desk 15-min chase | RETIRE-CANDIDATE | If revived, use Slack/Linear **events**, not 15-min cron (~150 wakes/week). |
| GIZ WhatsApp nudge | RETIRE-CANDIDATE | One-off complete. |
| Datathon run 9 check | RETIRE-CANDIDATE | Expired. |
| Fleet redesign COB report | RETIRE-CANDIDATE | One-off complete. |

---

### CTH Meetings (`7ea170b4`)

#### Close-of-week task push (`close-of-week-task-push`)

| | |
| :--- | :--- |
| Schedule | Fridays 09:00 and 15:00 COT (flex ±15 min) |
| Native trigger | **No** |
| Verdict | **KEEP-SCHEDULE** — due-task nudge is tied to Friday morning and COB; see NEW-ROUTINE section for single-run option. |
| Risk | Low; read-only Notion. No auto-send beyond notifying Gideon per existing desk rules. |
| Wakes/week | **2** → **1** if Gideon drops 09:00 (~**1 saved**, estimate) |

---

### Inbox desk (`d3d9dd60`)

#### Morning inbox dashboard (`810f2b41-…`)

| | |
| :--- | :--- |
| Schedule | Weekdays 06:45 |
| Native trigger | **No** — morning phone-first digest is time-bound. |
| Verdict | KEEP-SCHEDULE |
| Wakes/week | **5** |

#### Inbox triage (`inbox-triage`)

| | |
| :--- | :--- |
| Schedule | Weekdays 07:15 |
| Native trigger | **Partial** — Gmail new matching message. |
| Proposed | **CONVERT-PARTIAL:** batched Gmail trigger every 10–15 min 06:00–10:00 + **keep** 07:15 canonical report; never send/delete; Monica/Nancy/LG exclusions in filter. |
| Risk | Per-message wakes **increase** cost without batching; duplicate with dashboard reads. |
| Wakes/week | **5** scheduled before → **5–12** if unbatched (bad) or **5–7** batched (~**0–2 saved**, quality ↑) |

#### Inbox desk proactiveness sweep (`weekday-desk-sweep-d3d9dd60`)

| | |
| :--- | :--- |
| Schedule | Weekdays 07:30 flexible |
| Native trigger | **Partial** — could follow triage completion webhook (internal). |
| Verdict | KEEP-SCHEDULE short term; dedupe Gmail reads after triage trigger. |
| Risk | Triple Gmail read with #1 and #2. |
| Wakes/week | **5** (~**1** redundant overlap reducible) |

---

### Legal (`4b96b1e8`), Budget (`9ef6acd9`), Travel (`2599f250`) — zero routines

No scheduled Grok routines to convert. Approved next step is **NEW-ROUTINE** creation on Gmail (or GitHub for Infra-only items) per summary table — not a **KEEP-SCHEDULE** migration.

| Desk | Proposed first routine | Trigger type |
| :--- | :--- | :--- |
| Legal | Contract / MOU intake | Gmail |
| Budget | Receipt or failed payment watch | Gmail |
| Travel | Flight confirmation capture | Gmail |

---

## Top 5 conversions (ranked)

| Rank | Routine / candidate | One-line GO (for Gideon) |
| :---: | :--- | :--- |
| **1** | Granola post-meeting summary + actions (Orchestrator) | **GO:** Replace hourly Mon–Fri poll with Granola `event_source` on meeting end, assign single owner (Meetings vs Orchestrator), keep one optional 20:30 catch-up sweep. |
| **2** | **NEW** `cth-plugin` CI failure (Infra) | **GO:** Add GitHub `workflow_run`/`check_run` failure trigger on `gideonblaauw-creator/cth-plugin` and fold into builds tracker handoff to Orchestrator. |
| **3** | Infra builds tracker → Orchestrator | **GO:** GitHub failure/success events for registered repos; demote weekday 09:00/17:00 to weekly rollup only. |
| **4** | **NEW** Meeting ended (Meetings desk) | **GO:** Stand up Meetings-owned Granola end trigger for tasks + follow-up draft; pause Orchestrator #5 on same GO to prevent duplicate summaries. |
| **5** | **NEW** Receipt / failed payment (Budget) | **GO:** Gmail trigger for Nu, Anthropic, and Make payment-failure/receipt patterns with HITL and explicit exclusion of Monica/Nancy threads. |

---

## Safety and HITL (standing)

- **No** routine conversion should auto-send, post, pay, or delete without `#cth-ops-approvals` / existing HITL path.
- **Inbox triage** rules remain: no send/trash; no Monica Avila or Nancy Higuera payment threads.
- **Client Chinese walls** — Legal and Inbox filters must tag client mailboxes separately before widening triggers.
- **Duplicate wakes** — Granola end-of-meeting is the highest duplicate risk between Orchestrator #5 and future Meetings desk; resolve with single owner on rank **1** and **4** GO.

---

## Estimated fleet impact (order-of-magnitude)

| Category | Est. weekly wakes before | Est. after top-5 GO | Notes |
| :--- | ---: | ---: | :--- |
| Schedules in inventory (enabled) | ~**177–182** | ~**115–132** | Includes Meetings Fri×2; savings mostly Orchestrator Granola poll |
| NEW-ROUTINE triggers (additive) | 0 | ~**15–35** | CI + Budget + Legal + Travel + lead/appointment (net-new wakes) |
| **Net** | — | **~40–60 fewer** scheduled wakes | New event wakes partly offset savings |

All figures are **estimates** for planning; measure via `CTH-OPS · Core · log-run` after any implementation GO.

---

*Document generated read-only per ticket 3 Dec 2026. Awaiting Gideon's approval on any implementation — not for publish as external CleantechHUB voice.*