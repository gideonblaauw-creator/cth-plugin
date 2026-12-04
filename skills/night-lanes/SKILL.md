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