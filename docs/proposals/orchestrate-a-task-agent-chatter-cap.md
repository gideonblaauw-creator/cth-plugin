# Proposed patch: `orchestrate-a-task` skill (Grok Bot — not in `cth-plugin`)

**Status:** proposal only. No `skills/orchestrate-a-task/` directory exists in this repo. Apply this text to the Grok Bot **orchestrate-a-task** skill when Gideon merges the parent PR.

**Parent:** AGENT-CHATTER CAP — Gideon GO 3 Dec 2026 13:52 COT; fleet copy in [`PROTOCOLS.md`](../../PROTOCOLS.md) §8.

## Rationale (relayed)

From GrokBot Token Usage / a vartekx article (as relayed to Gideon): every agent-to-agent message counts toward usage, and every reply re-reads the whole chat history.

## Rules to add to Orchestrator task routing

1. **Maker ↔ checker:** cap at **two** review rounds per job. After that, mark **`FAILED-JUDGE`** and route to Gideon with gaps (aligned with open draft PR [#227](https://github.com/gideonblaauw-creator/cth-plugin/pull/227) on `cth-plugin`; reference, do not copy the judge rubric).
2. **Handoffs:** one SendToAgent (or equivalent) per finished Hands job — result, paths, bc-id, PR URL. No progress pings between agents.
3. **Desk wake:** on Hands completion, wake the desk that launched the job. Do **not** resume or recreate routine **`desk-15-min-chase`** (15-minute desk chase; currently paused).
4. **Inter-agent replies:** only when another agent asked a question or the reply is actionable. No acknowledgements or thanks.

## Orchestrator checks

- Reject or fold chatter that violates the cap before it amplifies context.
- Prefer completion webhooks / wakes over timer-based desk polling for Hands status.