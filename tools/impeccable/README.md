# Impeccable (vendored, read-only reference)

CleantechHUB tryout only. Upstream: [pbakaus/impeccable](https://github.com/pbakaus/impeccable) (Apache-2.0).

## Pinned commit

```
6b1eed9ab0ee4ae3b7257ed11024c70f91d5c607
```

Fetched: 2026-12-03. NPM package version at that commit: **4.13.1**.

## What we vendored

- `LICENSE` and `NOTICE.md` (full upstream)
- `skills/impeccable/` — agent skill entry and **audit**, **critique**, **critique-rubric** reference playbooks (free; no API)
- `scripts/` — local `impeccable` CLI wrapper (calls bundled detector when present)

## Free parts used in this tryout

| Part | Used? |
|------|-------|
| `impeccable detect` (local CLI / `npx impeccable@4.13.1`) | Yes |
| Agent playbooks: `audit`, `critique` | Yes (Cloud Hands execution) |
| Pro account rules, `login`, `taste`, `walkthrough`, live overlay server | **Skipped** (paid / account) |
| Chrome extension overlay | **Skipped** (not required for CLI) |

## Run detector (example)

From repo root with twin dev server on port 8877:

```bash
cd decks/datalab-free-twin && node tools/proxy-server.mjs &
npx impeccable@4.13.1 detect --json territories/bolivar/index.html territories/mompox/index.html
npx impeccable@4.13.1 detect --json http://127.0.0.1:8877/territories/bolivar/
```

Do not commit upstream's full crate tree; refresh this folder only when intentionally re-pinning.