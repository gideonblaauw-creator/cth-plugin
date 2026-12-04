#!/usr/bin/env bash
# list_flags.sh — list open .flag files and counts for the 17:00 pre-checker.
set -euo pipefail

readonly SCRIPT_NAME="list_flags"

usage() {
  cat <<'EOF'
Usage: list_flags.sh DATE [DESK-SLUG]

Print each open .flag line (ITEM-ID.flag, not .fixed) and a total count.
Omit DESK-SLUG to include every desk under precheck/flags/ for DATE.

Environment:
  PRECHECK_ROOT  Base archive path (default: /opt/claude-files)
EOF
}

err() {
  echo "${SCRIPT_NAME}: $*" >&2
  exit 1
}

validate_date() {
  local value="$1"
  if [[ ! "${value}" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]]; then
    err "DATE must be YYYY-MM-DD"
  fi
}

if [[ $# -lt 1 || $# -gt 2 ]]; then
  usage >&2
  exit 1
fi

DATE="$1"
DESK_FILTER="${2:-}"

validate_date "${DATE}"

ROOT="${PRECHECK_ROOT:-/opt/claude-files}"
FLAGS_ROOT="${ROOT}/Lanes/${DATE}/precheck/flags"

if [[ ! -d "${FLAGS_ROOT}" ]]; then
  echo "count=0"
  exit 0
fi

total=0

list_desk() {
  local desk="$1"
  local desk_dir="${FLAGS_ROOT}/${desk}"
  local desk_count=0
  local f
  shopt -s nullglob
  for f in "${desk_dir}"/*.flag; do
    cat "${f}"
    ((desk_count++)) || true
    ((total++)) || true
  done
  shopt -u nullglob
  if [[ -n "${DESK_FILTER}" ]]; then
    echo "count=${desk_count}"
  fi
}

if [[ -n "${DESK_FILTER}" ]]; then
  if [[ ! "${DESK_FILTER}" =~ ^[a-z0-9-]+$ ]]; then
    err "DESK-SLUG must match [a-z0-9-]+"
  fi
  if [[ -d "${FLAGS_ROOT}/${DESK_FILTER}" ]]; then
    list_desk "${DESK_FILTER}"
  else
    echo "count=0"
  fi
else
  for desk_dir in "${FLAGS_ROOT}"/*/; do
    [[ -d "${desk_dir}" ]] || continue
    desk="$(basename "${desk_dir}")"
    list_desk "${desk}"
  done
  echo "count=${total}"
fi