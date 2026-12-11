#!/usr/bin/env python3
"""Validate CTH Ops JSON schemas and optional fixture run files."""
from __future__ import annotations

import json
import sys
from pathlib import Path

import jsonschema
from jsonschema import Draft202012Validator

STANDARDS = Path(__file__).resolve().parent


def load_json(path: Path) -> dict:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def check_meta_schema(schema: dict, label: str) -> None:
    Draft202012Validator.check_schema(schema)
    print(f"OK meta-schema: {label}")


def validate_instance(instance: dict, schema: dict, label: str) -> None:
    validator = Draft202012Validator(schema)
    errors = sorted(validator.iter_errors(instance), key=lambda e: list(e.path))
    if errors:
        print(f"FAIL instance: {label}")
        for err in errors:
            print(f"  - {'/'.join(map(str, err.path)) or '<root>'}: {err.message}")
        sys.exit(1)
    print(f"OK instance: {label}")


def main() -> None:
    run_v6_schema = load_json(STANDARDS / "RUN-FILE-SCHEMA.v6.json")
    run_v5_schema = load_json(STANDARDS / "RUN-FILE-SCHEMA.v5.json")
    control_schema = load_json(STANDARDS / "CONTROL-FILE-SCHEMA.json")
    active_schema = load_json(STANDARDS / "RUN-FILE-SCHEMA.json")

    check_meta_schema(run_v6_schema, "RUN-FILE-SCHEMA.v6.json")
    check_meta_schema(control_schema, "CONTROL-FILE-SCHEMA.json")

    if run_v6_schema != active_schema:
        print("WARN: RUN-FILE-SCHEMA.json differs from RUN-FILE-SCHEMA.v6.json")
    else:
        print("OK: RUN-FILE-SCHEMA.json matches RUN-FILE-SCHEMA.v6.json")

    validate_instance(load_json(STANDARDS / "fixtures/run-v6-sample.json"), run_v6_schema, "fixtures/run-v6-sample.json")

    v5_fixture = STANDARDS / "fixtures/run-v5-historical.json"
    if not v5_fixture.is_file():
        v5_fixture = Path("/opt/claude-files/Ops/nightly/2026-12-11/XC-1211-01/run.json")
    validate_instance(load_json(v5_fixture), run_v5_schema, str(v5_fixture))

    print("All schema validations passed.")


if __name__ == "__main__":
    main()