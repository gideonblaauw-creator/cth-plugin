# Arena — competing Hands (high-stakes drafts)

**Scope:** High-stakes deliverables only — grant drafts, client decks, one-pagers, and similar packs. **Never** use for code, deploys, merges, routine packs, or internal low-stakes work.

**Depends on:** Cross-provider judge protocol in [PR #227](https://github.com/gideonblaauw-creator/cth-plugin/pull/227) (`skills/desks-workbenches-hands-tickets/references/cross-provider-judge-checker-ticket.md`). Merge #227 before relying on this doc in production.

**Gideon GO:** 3 Dec 2026 13:43 COT (arena protocol docs only; no agent launcher in this repo).

---

## When to use

Run an arena when a single maker outcome is costly to rework and the desk needs the best draft before human polish — not for volume grind or checker substitution on code/infra.

| Use arena | Do not use arena |
| :--- | :--- |
| Grant draft packs (Lane B / grant-shaped) | Lane A code, skills, PR craft |
| Client decks and one-pagers (pre-send draft) | Deploys, merges, credential work |
| Named high-stakes copy packs (desk flags in ticket) | Routine research, internal notes, low-stakes packs |

---

## Contest shape

1. Desk writes **one identical brief** (same plan block as any Hands ticket: Goal, Audience, Deliverable, Done when, Constraints).
2. Launch **2–3 fresh Hands agents in parallel**, each with a **stated different approach** and/or **model** on the ticket (`approach:` and `model:` fields for scoreboard only — not shown to judge).
3. **Default contestant:** `composer-2.5` with Fast OFF (`model_params: {fast: false}`), per [`skills/hands-model-routing/SKILL.md`](../../hands-model-routing/SKILL.md).
4. **Second model:** Allowed only if it is already available in Cursor and adds **no** new paid connector or API key. Any other model or paid connector needs Gideon's pay GO before launch.

Each contestant gets its own bc-id, branch or VPS folder, and exclusive write path. **Do not relaunch** a contest until the blocker named in the escalation is fixed.

---

## Isolation

- Contestants **must not** see another contestant's output (separate branches, separate VPS paths, no shared agent store paths).
- Desk records maker bc-ids and output paths on the arena ticket; judge ticket lists only blind candidate file paths.

---

## Blind judging

1. Desk strips **model** and **approach** labels from artifacts presented to the judge.
2. Rename deliverables to **Candidate A**, **Candidate B**, **Candidate C** (2 or 3 as launched).
3. Ticket **one** cross-provider judge Hands job (per #227) with read budget: brief + candidate files only.
4. Judge scores each candidate with the **same rubric and pass threshold as #227** (six criteria, 1–5; pass when no criterion below 3 and mean ≥ 4.0). Do not copy the rubric table into arena tickets — pointer only.
5. Judge records **per-candidate gap lists** on fail (numbered, brief-specific).

Judge models and fallbacks: see #227 reference (primary `claude-sonnet-5-5-medium`, fallbacks `gemini-4-neon-medium`, `gpt-6.2-sol-medium`).

---

## Outcome

| Result | Desk action |
| :--- | :--- |
| One or more candidates **pass** | **Winner** = highest mean among passers; tie-break by highest minimum criterion score, then desk choice logged in scoreboard. Winner pack goes to desk for edit/HITL. |
| Runner-up with useful fragments | Desk may **borrow named parts** from runner-up into the winner; log `borrowed_parts` in [`data/arena-scoreboard.csv`](../../../data/arena-scoreboard.csv). |
| **No** candidate passes | Desk receives **best candidate** (highest mean) marked **`FAILED-JUDGE`** with all gap lists and bc-ids; escalate per #227. |

**Loops:** No extra judge/maker loops beyond #227's **max 2** loops, and **only on the winner** (not on losers).

The arena **selects a draft**. It does **not** send to clients, deploy, or merge. Gideon's GO still gates send, deploy, and merge.

---

## Budget and caps

| Cap | Value |
| :--- | :--- |
| Arena contests per day | **~3** (count toward fleet **40 Hands launches/day**) |
| Launches per contest | 2–3 contestants + **1** judge = **3–4** launches |
| Steps per job | Respect **~60-step** cap per Hands job |
| Failed contest | Fix blocker before relaunch; do not burn launches on repeat |

Orchestrator counts arena launches inside the daily fleet cap.

---

## Scoreboard

After every contest, append one row per candidate to [`data/arena-scoreboard.csv`](../../../data/arena-scoreboard.csv). Monthly review informs model routing — see [`skills/hands-model-routing/SKILL.md`](../../hands-model-routing/SKILL.md) § Arena scoreboard.

---

## Desk ticket block (arena coordinator — copy/adapt)

```text
desk:
folder:
done-when: Winner path + judge PASS/FAIL; scoreboard rows; all bc-ids reported.
job-type: arena-competing-hands
task_type: grant-draft | client-deck | one-pager | <desk label>
contestants: 2 | 3
brief: <same plan block for every contestant>
contestant-tickets:
  - label: A
    approach: <one sentence — hidden from judge>
    model: composer-2.5
    fast: false
    write-path: <exclusive>
  - label: B
    approach: <different approach>
    model: composer-2.5
    fast: false
    write-path: <exclusive>
judge: cross-provider-judge per PR #227 reference
scoreboard: data/arena-scoreboard.csv
context: |
  Arena protocol: skills/desks-workbenches-hands-tickets/references/arena-competing-hands.md
  Judge rubric: skills/desks-workbenches-hands-tickets/references/cross-provider-judge-checker-ticket.md (PR #227)
```

---

## Human gates (unchanged)

- Client **send**, **deploy**, and **merge** still require Gideon's explicit GO.
- Arena output is **draft-only** until desk review and HITL complete.