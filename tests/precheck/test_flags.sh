#!/usr/bin/env bash
# test_flags.sh — unit tests for precheck flag scripts (uses PRECHECK_ROOT temp dir).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
WRITE="${ROOT}/scripts/precheck/write_flag.sh"
LIST="${ROOT}/scripts/precheck/list_flags.sh"
SUMMARIZE="${ROOT}/scripts/precheck/summarize.sh"

TESTS=0
FAILS=0

pass() {
  echo "PASS: $*"
  ((TESTS++)) || true
}

fail() {
  echo "FAIL: $*" >&2
  ((TESTS++)) || true
  ((FAILS++)) || true
}

TMP="$(mktemp -d)"
trap 'rm -rf "${TMP}"' EXIT
export PRECHECK_ROOT="${TMP}"
DATE="2026-12-04"
DESK="grants"

chmod +x "${WRITE}" "${LIST}" "${SUMMARIZE}"

# write valid flag
if "${WRITE}" "${DATE}" "${DESK}" "ai-42" "scope unclear" "digest says Q1 only" "confirm scope with owner"; then
  flag="${TMP}/Lanes/${DATE}/precheck/flags/${DESK}/ai-42.flag"
  if [[ -f "${flag}" ]]; then
    line="$(head -n1 "${flag}")"
    if [[ "${line}" == ai-42\ \|\ ISSUE:\ scope\ unclear\ \|\ CONTEXT:\ digest\ says\ Q1\ only\ \|\ FIX:\ confirm\ scope\ with\ owner ]]; then
      pass "write_flag creates expected one-liner"
    else
      fail "write_flag line mismatch: ${line}"
    fi
  else
    fail "write_flag did not create file"
  fi
else
  fail "write_flag valid case exited non-zero"
fi

# reject pipe in field
if "${WRITE}" "${DATE}" "${DESK}" "ai-43" "bad|pipe" "ctx" "fix" 2>/dev/null; then
  fail "write_flag should reject pipe in ISSUE"
else
  pass "write_flag rejects pipe in field"
fi

# reject long line
long_issue="$(printf 'x%.0s' {1..500})"
if "${WRITE}" "${DATE}" "${DESK}" "ai-44" "${long_issue}" "ctx" "fix" 2>/dev/null; then
  fail "write_flag should reject line over 400 chars"
else
  pass "write_flag rejects overlong line"
fi

# list_flags
out="$("${LIST}" "${DATE}" "${DESK}")"
if echo "${out}" | grep -q 'ai-42' && echo "${out}" | grep -q 'count=1'; then
  pass "list_flags prints line and count"
else
  fail "list_flags output unexpected: ${out}"
fi

# stats + summarize
stats_dir="${TMP}/Lanes/${DATE}/precheck/stats"
mkdir -p "${stats_dir}"
printf '3 2 1\n' >"${stats_dir}/${DESK}"

if "${SUMMARIZE}" "${DATE}"; then
  summary="${TMP}/Lanes/${DATE}/precheck/summary.txt"
  if grep -q 'desk=grants checked=3 clean=2 flagged=1 open_flags=1' "${summary}"; then
    pass "summarize writes per-desk and totals"
  else
    fail "summary content: $(cat "${summary}")"
  fi
else
  fail "summarize exited non-zero"
fi

echo "---"
echo "tests=${TESTS} fails=${FAILS}"
if (( FAILS > 0 )); then
  exit 1
fi
exit 0