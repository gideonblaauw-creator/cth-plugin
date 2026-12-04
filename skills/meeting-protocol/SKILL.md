---
name: meeting-protocol
description: >
  CTH Meeting Protocol v1 for PRE, DURING, and POST meeting work owned by the Orchestrator and CTH Meetings desk.
  Use when: running Meeting Prep Notes, Granola post-meeting summary and actions, meeting handoffs, or HITL for Notion and email.
  Do not use when: desk comms routing only (use cth-meetings-comms) or grant or proposal playbooks (use cth-grant or cth-proposal-build).
license: MIT
metadata:
  version: "1.0.0"
  category: operations
  desk: "CTH Meetings"
---

# CTH Meeting Protocol v1

This playbook defines how CleantechHUB prepares for, runs, and closes meetings. Evidence-based prep, Granola for notes, and Gideon HITL for every send, post, or Notion write.

## Rules (all phases)

1. Cite the source of every claim. Never invent facts, history, or attendee details.
2. Spanish for Colombian counterparts. English otherwise.
3. Nothing is sent, posted, or written to Notion without Gideon GO. Use inline GO / NO GO widget buttons (HARNESS.md, 22 Nov 2026).
4. Agents never press Send on external email. Gideon sends.
5. Meeting archive path on the VPS: `/opt/claude-files/Meetings/prep/YYYY-MM-DD.md` (source of truth on OVH; do not clone into this repo).

## PRE

**Owner:** Orchestrator routine `Meeting Prep Notes 07:00`. Weekdays 06:30 COT, delivered by 07:00 to Gideon Orchestrator chat and his Slack DM.

1. Read today's calendar. Skip holds, focus blocks, travel, and events with no other attendees. Check for cancellations.
2. Write one numbered brief per remaining meeting. Each brief includes:
   1. When, where, and link.
   2. Who attends, with a one-line bio per person.
   3. Org snapshot for each relevant organization.
   4. History from Gmail, Monday, Drive, and the last Granola note (cite each source).
   5. Why we meet and useful angles.
   6. Timed agenda.
   7. Questions to ask.
   8. Risks.
   9. Next steps to walk out with.
   10. A Tough Conversations line: techniques plus suggested wording (evidence only).
3. Archive the full pack at `/opt/claude-files/Meetings/prep/YYYY-MM-DD.md`.

Done when: every non-skipped meeting has one brief, every claim has a cited source, and the pack is archived by 07:00 COT.

## DURING

1. Granola takes the notes. The plan has no transcripts.
2. CTH Bot (meeting bot, reports to the CTH Meetings desk) joins only when Gideon asks.
3. Do not post in the meeting chat without Gideon ask.

## POST

**Owner:** Orchestrator routine `Granola post-meeting summary + actions`. Every 20 minutes on weekdays 07:00-17:40 COT.

1. **Summary** — Title, time in COT, 3-5 sentences, and a Granola link.
2. **Action items** — Shape each item as a row for the Notion Action Items page:
   - action
   - Owner desk
   - Agent
   - type
   - lane
   - due date (at most 7 days out)
   
   Save rows to `pending.json`. Show a GO / NO GO widget before writing to Notion. Never write to Notion without GO.
3. **Summary email** — Draft a card from `gideon.blaauw@cleantechhub.net` to external attendees, cc `angelica.diaz@cleantechhub.net`. Thank them and list the summary and next steps. Never sent by an agent; Gideon presses Send.
4. **Desk records** — Send the summary and action rows to the CTH Meetings desk for its records.
5. **Alerts** — Alert Gideon at once if Granola fails, or if a meeting with outside attendees has no note 60 minutes after it ends.

## Night rule

1. No questions or GO cards after the 17:00 HITL walkthrough.
2. Meetings that end after 17:00 get their summary card and GO at the first POST run the next morning.

## Handoffs

1. Grant concepts go to **CTH Grants** (`cth-grant`, grant comms skills).
2. Client RFPs go to **CTH Proposals** (`cth-proposal-build`, proposals comms skills).
3. Actions follow the **Action Item Protocol** (draft v2.1, 24-hour external deadline).

## HITL

1. No summary email send, no meeting chat post, and no Notion write without Gideon GO.
2. GO / NO GO must use inline widget buttons, not prose-only asks.

## Related skills

| Skill | When instead |
| --- | --- |
| `cth-meetings-comms` | Desk comms, calendar invites, and coordination routing only |
| `cth-grant` | Donor or grant concept work from a meeting |
| `cth-proposal-build` | Client RFP or commercial proposal work from a meeting |