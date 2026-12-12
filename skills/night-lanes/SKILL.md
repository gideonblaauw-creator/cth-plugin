---
name: night-lanes
description: >-
  Night and nightly-lane maker and checker git rules — push to own cursor/* branch,
  no PR or main by makers; separate read-only checkers.
---
# Night lanes — maker push rule (Gideon GO 4 Dec 2026)

Night makers always commit **and** push to their own `cursor/*` branch. Never push to `main`, never open a PR, never merge, never force-push.

Fresh checkers (a separate agent, never the maker) read the pushed branch and never push.

If a maker's branch is not on GitHub, the run is logged as **unpushed** and carried to the close-out.

## Definition of done (night maker)

A night maker is **not** finished until all of the following are true:

1. Its work is **committed**.
2. Its own `cursor/*` branch is **pushed** to `origin`.
3. `git ls-remote origin <branch>` equals local `git rev-parse HEAD` (remote tip matches local HEAD).
4. Its final report states **branch name** and **HEAD sha**.

If any item is missing, status is **BLOCKED (unpushed)** — not done.

The **06:30 close-out** runs `git ls-remote origin <branch>` for every maker. Missing branch or mismatched sha is a **protocol miss** and gets a **rescue row** in the next night's queue.

Checkers launch only against a sha **present on GitHub**.