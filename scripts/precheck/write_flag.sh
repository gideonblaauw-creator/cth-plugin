#!/usr/bin/env bash
# write_flag.sh — atomic one-line pre-check flag file for Action Item Lifecycle stage 0.
set -euo pipefail

readonly SCRIPT_NAME="write_flag"
readonly MAX_LINE=400

usage() {
  cat <<'EOF'
Usage: write_flag.sh DATE DESK-SLUG ITEM-ID ISSUE CONTEXT FIX

Write one flag file under Lanes/DATE/precheck/flags/DESK-SLUG/ITEM-ID.flag.
Fields must not contain pipe (|) characters. DESK-SLUG and ITEM-ID: [a-z0-9-] only.

Environment:
  PRECHECK_ROOT  Base archive path (default: /opt/claude-files)
EOF
}

err() {
  echo "${SCRIPT_NAME}: $*" >&2
  exit 1
}

validate_slug() {
  local label="$1"
  local value="$2"
  if [[ ! "${value}" =~ ^[a-z0-9-]+$ ]]; then
    err "${label} must match [a-z0-9-]+ (got invalid characters)"
  fi
}

validate_no_pipe() {
  local label="$1"
  local value="$2"
  if [[ "${value}" == *"|"* ]]; then
    err "${label} must not contain pipe (|)"
  fi
}

validate_date() {
  local value="$1"
  if [[ ! "${value}" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
    err "DATE must be YYYY-MM-DD"
  fi
}

if [[ $# -ne 6 ]]; then
  usage >&2
  exit 1
fi

DATE="$1"
DESK="$2"
ITEM_ID="$3"
ISSUE="$4"
CONTEXT="$5"
FIX="$6"

validate_date "${DATE}"
validate_slug "DESK-SLUG" "${DESK}"
validate_slug "ITEM-ID" "${ITEM_ID}"
validate_no_pipe "ISSUE" "${ISSUE}"
validate_no_pipe "CONTEXT" "${CONTEXT}"
validate_no_pipe "FIX" "${FIX}"

ROOT="${PRECHECK_ROOT:-/opt/claude-files}"
FLAG_DIR="${ROOT}/Lanes/${DATE}/precheck/flags/${DESK}"
FLAG_PATH="${FLAG_DIR}/${ITEM_ID}.flag"

line="${ITEM_ID} | ISSUE: ${ISSUE} | CONTEXT: ${CONTEXT} | FIX: ${FIX}"
if (( ${#line} > MAX_LINE )); then
  err "flag line exceeds ${MAX_LINE} characters (${#line})"
fi

mkdir -p "${FLAG_DIR}"
tmp="${FLAG_PATH}.$$.tmp"
printf '%s\n' "${line}" >"${tmp}"
mv -f "${tmp}" "${FLAG_PATH}"