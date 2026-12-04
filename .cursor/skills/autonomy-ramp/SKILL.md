---
name: autonomy-ramp
description: >
  Nightly Runs autonomy ramp for Orchestrator: launch and HITL card budgets, L0–L3 levels,
  promotion gates, quality gates, and measurement. Use when: night launch budget, autonomy
  level, promote or demote an action class, autonomy ledger, overnight Autonomy section,
  or 06:30 close-out metrics. Do not use when: Action Items row shape only (use
  action-item-protocol) or night maker git push rules (use night-lanes).
license: MIT
metadata:
  version: "1.1.0"
  category: operations
  desk: Orchestrator
  approved: "2026-12-04T13:52 America/Bogota"
  approver: Gideon Blaauw
---

# Nightly Runs autonomy ramp

**Approved:** Gideon Blaauw, 4 Dec 2026, 13:52 COT.

## Goal

Over time, more actions run fully on their own without HITL.

- Night **maker launches** go from **40** to **100**. Checker runs do not count toward this target.
- HITL **review cards** go from **40** to **20**.
- **Target date:** 31 Jan 2027, but only if the quality gates hold. Otherwise the last step moves to February.

## Autonomy levels

Levels apply by **item type** (see catalogue) and **Output type**.

| Level | Name | Typical scope |
| --- | --- | --- |
| **L0** | Auto | Research, internal documents, data refresh, Notion status updates, test-only code. |
| **L1** | Auto plus digest | Internal merges and similar items listed in the **06:30** report once the item type earns autonomy (see rule below). Until then, internal merges still need Gideon's typed GO in Infra. |
| **L2** | Batch GO | Similar items on one card (for example 10 outreach emails). |
| **L3** | Always single HITL | Anything sent or posted under Gideon's name, payments, keys and credentials, legal documents, client-facing decks, and public deploys. **L3 never moves.** |

**Gideon's approved choice (4 Dec 2026):** The first class to leave per-item review is **merges to internal repos (L1)**. An internal merge runs without a typed GO only after that **item type** reaches the autonomy rule below. Until then, merges still need his typed GO in Infra.

## Promotion and demotion

**Autonomy rule:** **ITEM TYPE + QUALITY SCORE > 90% = AUTONOMY** for that type (subject to level caps in the catalogue).

- **Quality score** for an item type = the share of its **last 10 or more** answered items (rolling window from the ledger) that were **both** checker first-pass PASS **and** approved by Gideon **unchanged**.
- Threshold: **strictly above 90%**, with **at least 10** classified items.
- **One reject** or **one incident** for that type **demotes at once** (autonomy off until the score recovers).
- Gideon confirms **each promotion** at the **17:00** walkthrough. No agent promotes a type itself.

This rule **replaces** “10 approvals in a row” as the per-type promotion rule. The **7-night global gates** in Quality gates still apply before each **ramp step** (launch/HITL budget increase).

## Quality gates

Check these on the **last 7 nights** before each ramp step up:

| Gate | Threshold |
| --- | --- |
| First-pass checker PASS | At least **75%** |
| Unpushed makers | **0** |
| Gideon approve-unchanged | At least **80%** |
| Disk, swap, and load | Within limits |

If a gate is red, hold the step.

## Ramp schedule

| Window | Maker launches | HITL cards (about) |
| --- | ---: | ---: |
| Baseline at **40** launches until **11 Dec 2026** | 40 | 40 |
| **11 to 24 Dec 2026** | 55 | 35 |
| **5 to 18 Jan 2027** | 75 | 28 |
| **19 to 31 Jan 2027** | 100 | 20 |

During baseline, every card gets an outcome: `approved_unchanged`, `edited`, `rejected`, or `no_go`.

## Item type catalogue

Each ledger line uses **item_type** `IT-xx` from this table. Unlisted work stays unclassified until mapped.

| ID | Item type | Output type | Example | Start level | Can reach autonomy | Notes |
| --- | --- | --- | --- | --- | --- | --- |
| IT-01 | Merge to internal repo (docs only) | Code change | README or AGENTS edit on `cth-plugin` | L1 | Yes | First promotion candidate per Gideon |
| IT-02 | Merge to internal repo (skill or protocol text) | Code change | Update `skills/harness/SKILL.md` | L1 | Yes | No secrets in diff |
| IT-03 | Merge internal code (CI green) | Code change | Feature branch with green checks | L1 | Yes | Requires checker PASS and CI |
| IT-04 | Dependency bump (internal repo) | Code change | Patch-level `requirements` or lockfile | L1 | Yes | Scope-limited bumps only |
| IT-05 | Notion status update | Config / infra | Set page status to Done | L0 | Yes | Single property change |
| IT-06 | Notion row backfill | Research / data | Fill empty columns on one database row | L0 | Yes | No client PII export |
| IT-07 | Monday board status sync | Config / infra | Move item to “In review” | L0 | Yes | One board, known column |
| IT-08 | Dashboard data refresh | Research / data | Reload KPI sheet into internal dashboard | L0 | Yes | Read-only sources |
| IT-09 | Desk research brief | Research / data | Two-page scan on a grant deadline | L0 | Yes | Internal audience |
| IT-10 | Meeting prep brief | Document | Agenda plus context for tomorrow's call | L0 | Yes | Internal |
| IT-11 | Meeting summary and action rows | Document | Granola notes to Action Items rows | L0 | Yes | Follow `action-item-protocol` |
| IT-12 | Competitor or peer scan | Research / data | Three peers, pricing and positioning | L0 | Yes | No outbound send |
| IT-13 | Email-format lookup (no send) | Research / data | Mail Finder pattern for one domain | L0 | Yes | Lookup only |
| IT-14 | Internal deck draft | Deck / PDF | Harness weekly update slides | L1 | Yes | Not client-facing |
| IT-15 | Internal one-pager | Document | Nexus program summary HTML | L0 | Yes | CTH brand |
| IT-16 | Client-facing deck | Deck / PDF | Sustenttia proposal deck | L3 | No | Always HITL |
| IT-17 | Outreach email batch draft | Email draft | Ten cold emails as drafts | L2 | Yes | Cap at L2; no send |
| IT-18 | Email send | Email draft | Send approved newsletter | L3 | No | Always HITL |
| IT-19 | Social post draft | Document | LinkedIn copy draft | L2 | Yes | Cap at L2 |
| IT-20 | Social post publish | Decision only | Post live to channel | L3 | No | Always HITL |
| IT-21 | WhatsApp reply send | Decision only | Send reply as Gideon | L3 | No | Always HITL |
| IT-22 | Invoice or payment | Decision only | Mark bill paid in tool | L3 | No | Always HITL |
| IT-23 | Legal document or MOU | Document | Signed MOU PDF | L3 | No | Always HITL |
| IT-24 | Keys, credentials, or secrets | Config / infra | Rotate token in Infisical | L3 | No | Always HITL |
| IT-25 | Public deploy | Config / infra | Promote to production domain | L3 | No | Always HITL |
| IT-26 | Internal Vercel preview deploy | Config / infra | Preview URL for PR | L1 | Yes | Not production |
| IT-27 | Inbox triage (archive clear noise) | Decision only | Archive newsletters, keep actionable | L0 | Yes | No send |
| IT-28 | Calendar hold (internal) | Decision only | Block focus time | L0 | Yes | Internal attendees |
| IT-29 | Routine prompt edit | Code change | Cursor rule tweak on internal repo | L1 | Yes | Small text diff |
| IT-30 | Translation of internal doc | Document | EN to ES for internal wiki page | L0 | Yes | Gideon spot-check until autonomy |

L3 types stay **Can reach autonomy: No** forever.

## Rework fixes

These are the first-pass quality levers:

1. Every ticket states **audience**, **goal**, and **recipient**.
2. Makers render and self-check their output (PNG or PDF) for blank bands, clipping, and placeholders before handoff.
3. The standing pre-checker runs before a card reaches Gideon.

## Measurement

**Ledger.** Orchestrator appends one JSON line per answered GO card to `/workspace/nightly-lanes/autonomy-ledger.jsonl` on the box. Each line includes:

- `date`
- `item_type` (`IT-xx`, or omit for legacy lines)
- `output_type`
- `item`
- `checker_first_pass` (`true`, `false`, or `null` when no checker ran)
- `outcome`

Old lines without `item_type` count as **unclassified** for per-type scores.

**06:30 close-out.** The close-out writes an **Autonomy** section in `overnight.md`. It includes:

- Maker launches (checker runs excluded from the 100 target)
- Launches and **Cursor spend trend** (no fixed monthly ceiling; alert Gideon if spend moves sharply)
- First-pass PASS rate (global)
- Per **item type**: count, **quality score**, and whether score is **> 90%** with **10+** items (**promotion candidate**)
- Cards by Output type
- 7-day outcomes (global)
- Current ramp step
- Gate status (7-night gates)

Report only. The budget changes only on Gideon's GO.

## Decisions (4 Dec 2026)

Gideon Blaauw, 13:52 COT:

1. **First class off per-item review:** merges to **internal repos (L1)**. Internal merge without typed GO only after the item type hits the autonomy rule; until then, typed GO in Infra still required.
2. **100-launch target:** counts **maker launches only**. Checker runs do **not** count.
3. **Cursor spend:** **no monthly ceiling** for now. Spend is monitored; the **06:30** close-out reports launches and spend trend; alert Gideon if spend moves sharply.

## Related skills

| Skill | When instead |
| --- | --- |
| `action-item-protocol` | Output column, HITL card shape, and review packs |
| `nightly-lanes` | Lane queue, waves, and morning close-out paths |
| `night-lanes` | Night maker push to own `cursor/*` branch |
| `pre-checker` | Standing pre-check before cards reach Gideon |
| `harness` | Cloud Hands tickets and HITL locks |