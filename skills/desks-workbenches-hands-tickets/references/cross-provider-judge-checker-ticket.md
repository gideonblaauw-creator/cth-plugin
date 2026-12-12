# Cross-provider judge — checker ticket template

**Scope:** Research packs and grant packs only (Lane B or grant-shaped deliverables). Code tickets, deploys, merges, credentials, and other high-risk work keep existing checker rules in `PROTOCOLS.md` §2.2 and `skills/harness/SKILL.md` (checker by risk).

**Idea source:** EXM7777 deep-research stack ([X post](https://x.com/EXM7777/status/2128126295494250672)); adapted for CTH Hands with zero new paid spend by default.

---

## Maker → judge flow

1. Desk tickets a **maker** Hands job (`composer-2.5`, `fast=false`) that produces the pack and records the pack path(s) and bc-id.
2. Desk tickets a **separate fresh** judge Hands job on a model from a **different provider** than the maker. The judge is read-only: it does not edit the pack.
3. Judge scores the pack against the original brief using the rubric below.
4. **Pass:** desk receives the pack as normal (review + ready-ping with maker bc-id, judge bc-id, scores).
5. **Fail:** judge returns a numbered gap list; desk re-tickets the **maker** with that list only (same brief, same paths). **Max 2 judge loops** total (initial judge + up to 2 maker reruns).
6. After **2 failed loops**, desk marks the work **`FAILED-JUDGE`**, attaches the latest gap list and all bc-ids, and escalates to Gideon. Do not silently drop failed packs.

---

## Models (zero new paid spend by default)

| Role | Model | Provider | Notes |
| :--- | :--- | :--- | :--- |
| Maker | `composer-2.5` (`fast=false`) | Cursor | Locked Hands default (`skills/hands-model-routing/SKILL.md`). |
| Judge (primary) | `claude-sonnet-5-5-medium` | Anthropic | Different provider than maker; already in Cursor model selection. |
| Judge (fallback 1) | `gemini-4-neon-medium` | Google | Use if Sonnet unavailable or rate-limited. |
| Judge (fallback 2) | `gpt-6.2-sol-medium` | OpenAI | Second fallback only. |

**Needs Gideon pay GO (do not launch without explicit GO):** dedicated provider API keys outside Cursor subscription, `claude-opus-5-5-*` / `gpt-6.2-astra-*` / other high-tier models marked HOLD in hands-model-routing, or any net-new paid connector for judging.

---

## Rubric (score each 1–5)

| # | Criterion | 1 = poor | 5 = excellent |
| :---: | :--- | :--- | :--- |
| 1 | **Brief coverage** | Major ask missing | Every brief field addressed |
| 2 | **Sources and verifiability** | Unsourced or dead links | Claims tied to reachable sources |
| 3 | **Factual accuracy** | Clear errors or contradictions | No material errors vs sources |
| 4 | **Gaps and open questions** | Hidden gaps or false certainty | Gaps named; unknowns flagged |
| 5 | **Format and pack compliance** | Wrong structure or desk format miss | Matches ticket plan and desk format |
| 6 | **Actionability for desk** | Desk cannot act without rework | Clear next steps, files, and decisions |

**Pass threshold:** No criterion below **3**, and **mean score ≥ 4.0** (sum ≥ 24 on 6 criteria).

**Fail:** Any criterion below 3, or mean &lt; 4.0 → emit gap list (see output format).

---

## Read budget (judge job)

The judge may read **only**:

- The ticket brief (plan block: Goal, Audience, Deliverable, Done when, Constraints).
- The pack file(s) named on the maker ticket (`files:` / exclusive write path).

Set `read-budget:` on the judge ticket (example: `≤3 files, ≤150 KB total`). Do not open the VPS, whole Drive trees, or maker chat logs. Files &gt; 200 KB: verify by hash/size/grep per token budget protocol; do not load full PDFs into the judge context.

---

## Checker ticket block (copy into judge ticket)

```text
desk:
folder:
done-when: Judge returns PASS or numbered gap list; scores recorded; judge bc-id reported.
job-type: cross-provider-judge
maker-bc-id: <maker run bc-id>
judge-loop: 1 | 2          # 1 = first judge after maker; 2 = after first maker rerun
model: claude-sonnet-5-5-medium
read-budget: ≤3 files, ≤150 KB — brief + pack only
files:
  - <path to brief or ticket plan excerpt>
  - <path to pack markdown/html/pdf summary if ≤200 KB>
lane: drive-folder | github-pr
reviewer: read-only — no pack edits
context: |
  Cross-provider judge for research/grant pack. Score rubric in
  skills/desks-workbenches-hands-tickets/references/cross-provider-judge-checker-ticket.md.
  Provider must differ from maker (maker was composer-2.5 / Cursor).
```

---

## Judge output format (required)

```text
JUDGE-RESULT: PASS | FAIL
judge-loop: <1|2>
maker-bc-id: <id>
scores:
  brief_coverage: <1-5>
  sources_verifiability: <1-5>
  factual_accuracy: <1-5>
  gaps_open_questions: <1-5>
  format_compliance: <1-5>
  actionability: <1-5>
mean: <float>
threshold: pass if min≥3 and mean≥4.0

# Only if FAIL:
gaps:
  1. <specific gap tied to brief or rubric row>
  2. ...
```

On **FAIL**, the desk copies `gaps:` into the **maker** rerun ticket `context:` and increments `judge-loop` on the next judge ticket. On **FAIL** after loop 2, set desk state **`FAILED-JUDGE`** and attach this block to the Orchestrator ready-ping.