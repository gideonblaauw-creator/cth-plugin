# CTH Ops harness (VPS mirror)

Git **source of truth** for nightly run schemas and process docs. After merge to `main`, sync this tree to the VPS Archive:

`/opt/claude-files/Ops/` ← `cth-plugin/ops/`

| Repo path | VPS path |
|-----------|----------|
| `ops/nightly-runs-process.md` | `/opt/claude-files/Ops/nightly-runs-process.md` |
| `ops/standards/*` | `/opt/claude-files/Ops/standards/*` |

## Ops v6 (OPS-AT26, 11 Dec 2026)

**`schema_version: "6.0"` is mandatory** for all new run manifests and nightly/daytime runs effective **2026-12-11**. Historical on-disk v5 rows validate against `RUN-FILE-SCHEMA.v5.json` for replay only.

Validate locally or on VPS:

```bash
python3 ops/standards/validate-schemas.py
```

Changelog: `ops/standards/OPS-V6-CHANGELOG-2026-12-11.md`