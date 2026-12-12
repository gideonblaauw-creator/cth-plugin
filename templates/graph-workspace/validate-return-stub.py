#!/usr/bin/env python3
"""
UNUSED — local draft helper only. Not invoked by Harness or Cloud Hands.
Validates return JSON against return-schema.json if jsonschema is installed.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent


def main() -> int:
    if len(sys.argv) != 2:
        print("Usage: validate-return-stub.py <return.json>", file=sys.stderr)
        return 2
    data = json.loads(Path(sys.argv[1]).read_text())
    schema = json.loads((ROOT / "return-schema.json").read_text())
    try:
        import jsonschema  # optional dependency
    except ImportError:
        print("jsonschema not installed; stub skips validation", file=sys.stderr)
        return 0
    jsonschema.validate(data, schema)
    print("OK")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())