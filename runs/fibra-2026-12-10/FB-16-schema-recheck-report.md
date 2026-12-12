# FB-16: Independent v5 schema re-check (2026-12-10)

Independent checker **FB-16** re-validated all `*.asset.control.json` files on the three remediated FIBRA Wave 2/3 draft PRs after maker fixes. Schema authority: `origin/cursor/fb-07-accelerator-map-2897` → `nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json` (loaded 2026-12-10 after `git fetch origin`).

## Verdict summary

| PR | Branch | Run / focus | Control file(s) | **Verdict** |
|----|--------|-------------|-----------------|-------------|
| [#257](https://github.com/gideonblaauw-creator/cth-plugin/pull/257) | `origin/cursor/fibra-fb11-desk-brief-6de0` | FB-11 Desk Brief | `runs/fibra-2026-12-10/fb-11.asset.control.json` | **PASS** |
| [#259](https://github.com/gideonblaauw-creator/cth-plugin/pull/259) | `origin/cursor/fb-08-fibra-handbook-6b78` | FB-08 Handbook | `runs/fibra-2026-12-10/fb-08.asset.control.json` | **PASS** |
| [#261](https://github.com/gideonblaauw-creator/cth-plugin/pull/261) | `origin/cursor/fibra-fb10-deck-build-32f0` | FB-10 Deck (+ FB-09 outline on same branch) | `decks/fibra-2026-12-11/fb-09.asset.control.json`, `decks/fibra-2026-12-11/fb-10.asset.control.json` | **FAIL** |

**Overall:** 2 of 3 PRs pass. PR **#261** fails because **`fb-09.asset.control.json`** does not meet v5 requirements (see below). **`fb-10.asset.control.json`** on the same branch passes in isolation.

## Checks applied (each control file)

1. **JSON Schema** — `jsonschema` (`Draft202012Validator`) against `RUN-FILE-SCHEMA.v5.json` (exit 0 required).
2. **SHA-256** — For every `assets[]` entry that lists `sha256`, recompute from the file blob on the PR branch and require an exact match.
3. **`retrieval_date`** — Top-level field present and non-empty (`format: date` per schema).
4. **`assets[].role`** — Each value must be one of `primary`, `control`, or `support`.

Asset paths were read with `git show <branch>:<path>` so validation reflects PR branch content, not `main`.

## PR #257 — FB-11 Desk Brief — **PASS**

| Check | Result |
|-------|--------|
| `jsonschema` on `fb-11.asset.control.json` | OK |
| `retrieval_date` | `2026-12-10` |
| All `assets[].role` | `primary` / `support` / `control` only |
| SHA-256 (all listed hashes) | All matched |

## PR #259 — FB-08 Handbook — **PASS**

| Check | Result |
|-------|--------|
| `jsonschema` on `fb-08.asset.control.json` | OK |
| `retrieval_date` | `2026-12-10` |
| All `assets[].role` | `primary` / `support` / `control` only |
| SHA-256 (all listed hashes) | All matched |

## PR #261 — FB-10 Deck — **FAIL**

Two control files exist on this branch. Treat **PR #261** as **FAIL** until **`fb-09.asset.control.json`** is remediated.

### `decks/fibra-2026-12-11/fb-10.asset.control.json` — **PASS**

| Check | Result |
|-------|--------|
| `jsonschema` | OK |
| `retrieval_date` | `2026-12-10` |
| All `assets[].role` | Valid enum values |
| SHA-256 | All listed hashes matched (including `index.html`, PDF, `deck.yaml`, CSS, `deck-meta.json`, `SOURCES.md`) |

### `decks/fibra-2026-12-11/fb-09.asset.control.json` — **FAIL**

| Check | Result |
|-------|--------|
| `jsonschema` | **FAIL** — missing required `retrieval_date`; `assets[1].role` = `sources` (not in enum) |
| `retrieval_date` | **Missing** |
| `assets[1].role` | **`sources`** — must be `primary`, `control`, or `support` (recommend `support` for `SOURCES.md`) |
| SHA-256 `decks/fibra-2026-12-11/SOURCES.md` | **Mismatch** — control lists `9c76173a…e87d9`, branch blob is `ee9626a6…e9627` (matches hash in `fb-10.asset.control.json` for the updated file) |

### Suggested maker fixes (PR #261 / FB-09 control only)

1. Add top-level `"retrieval_date": "2026-12-10"` (or the date sources were frozen).
2. Change `SOURCES.md` asset `role` from `sources` to `support`.
3. Update `SOURCES.md` `sha256` to `ee9626a67d17e3bde2e7b0ab0650011f1c3f6e18d41767a79c822687c25e9627` (or re-list after intentional content change).

## Reproduction

From repo root, with `jsonschema` installed (`pip install jsonschema`):

```bash
git fetch origin
SCHEMA_REF=origin/cursor/fb-07-accelerator-map-2897:nightly-lanes/standards/RUN-FILE-SCHEMA.v5.json
git show "$SCHEMA_REF" > /tmp/RUN-FILE-SCHEMA.v5.json
# Validate each control file, e.g.:
git show origin/cursor/fibra-fb11-desk-brief-6de0:runs/fibra-2026-12-10/fb-11.asset.control.json \
  | python3 -m jsonschema -i /dev/stdin /tmp/RUN-FILE-SCHEMA.v5.json
```

FB-16 used an equivalent Python runner that also verifies SHA-256 and role enums on each branch listed above.

---

**Checker:** FB-16 (independent re-check)  
**Status:** Complete — no merges performed.