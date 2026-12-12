# Proposal — wire FRESH-CHAT HANDOFF into Grok Bot skill/profile

**Status:** Proposal only (no Grok Bot skill on `main` in this repo).

**Canonical protocol (merge first):**

- `skills/desks-workbenches-hands-tickets/references/fresh-chat-handoff.md`
- `tickets/HANDOFF_TEMPLATE.md`
- `PROTOCOLS.md` (cross-link)

**Suggested one-paragraph trigger for the live Grok Bot system prompt or skill:**

> When a desk, workbench, or Orchestrator thread hits a handoff trigger (see fresh-chat-handoff reference), draft a handoff with `tickets/HANDOFF_TEMPLATE.md`, pass checker review, and request Gideon GO before opening a fresh agent. Per relayed vartekx *Grok Bot Token Usage* claims: agent-to-agent messages bill usage and each reply re-reads full history—do not continue heavy work in stale threads. Retire or hide the old chat only after a second Gideon GO for that thread.

Apply in the Grok Bot skill store / fleet profile editor when Infrastructure runs the next profile shard update—not via Hands auto-edit.