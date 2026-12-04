#!/usr/bin/env bash
# summarize.sh — write precheck/summary.txt with per-desk checked/clean/flagged counts.
set -euo pipefail

readonly SCRIPT_NAME="summarize"

usage() {
  cat <<'EOF'
Usage: summarize.sh DATE

Write Lanes/DATE/precheck/summary.txt. Per desk, reads optional
precheck/stats/DESK-SLUG (one line: CHECKED CLEAN FLAGGED integers from the maker).
Verifies FLAGGED matches open *.flag count; warns on stderr if not.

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

count_open_flags() {
  local desk_dir="$1"
  local n=0
  shopt -s nullglob
  local f
  for f in "${desk_dir}"/*.flag; do
    [[ -f "${f}" ]] && ((n++)) || true
  done
  shopt -u nullglob
  echo "${n}"
}

if [[ $# -ne 1 ]]; then
  usage >&2
  exit 1
fi

DATE="$1"
validate_date "${DATE}"

ROOT="${PRECHECK_ROOT:-/opt/claude-files}"
LANE="${ROOT}/Lanes/${DATE}"
PRECHECK="${LANE}/precheck"
STATS="${PRECHECK}/stats"
FLAGS="${PRECHECK}/flags"
SUMMARY="${PRECHECK}/summary.txt"

mkdir -p "${PRECHECK}"

desks=()
if [[ -d "${STATS}" ]]; then
  shopt -s nullglob
  for s in "${STATS}"/*; do
    [[ -f "${s}" ]] || continue
    desks+=("$(basename "${s}")")
  done
  shopt -u nullglob
fi
if [[ -d "${FLAGS}" ]]; then
  for desk_dir in "${FLAGS}"/*/; do
    [[ -d "${desk_dir}" ]] || continue
    d="$(basename "${desk_dir}")"
    if [[ " ${desks[*]:-} " != *" ${d} "* ]]; then
      desks+=("${d}")
    fi
  done
fi

tmp="${SUMMARY}.$$.tmp"
: >"${tmp}"

total_checked=0
total_clean=0
total_flagged=0

for desk in $(printf '%s\n' "${desks[@]:-}" | sort -u); do
  [[ -n "${desk}" ]] || continue
  flagged_fs=0
  if [[ -d "${FLAGS}/${desk}" ]]; then
    flagged_fs="$(count_open_flags "${FLAGS}/${desk}")"
  fi

  checked="-"
  clean="-"
  flagged_stat="${flagged_fs}"

  if [[ -f "${STATS}/${desk}" ]]; then
    read -r checked clean flagged_stat <"${STATS}/${desk}" || true
    if [[ ! "${checked}" =~ ^[0-9]+$ ]] || [[ ! "${clean}" =~ ^[0-9]+$ ]] || [[ ! "${flagged_stat}" =~ ^[0-9]+$ ]]; then
      err "stats file ${STATS}/${desk} must be one line: CHECKED CLEAN FLAGGED (non-negative integers)"
    fi
    if [[ "${flagged_stat}" != "${flagged_fs}" ]]; then
      echo "${SCRIPT_NAME}: warning: ${desk} stats flagged=${flagged_stat} but filesystem has ${flagged_fs} .flag files" >&2
    fi
  else
    checked="${flagged_fs}"
    clean=0
    flagged_stat="${flagged_fs}"
  fi

  printf 'desk=%s checked=%s clean=%s flagged=%s open_flags=%s\n' \
    "${desk}" "${checked}" "${clean}" "${flagged_stat}" "${flagged_fs}" >>"${tmp}"

  if [[ "${checked}" =~ ^[0-9]+$ ]]; then
    ((total_checked += checked)) || true
  fi
  if [[ "${clean}" =~ ^[0-9]+$ ]]; then
    ((total_clean += clean)) || true
  fi
  ((total_flagged += flagged_fs)) || true
done

printf 'total checked=%s clean=%s flagged=%s\n' \
  "${total_checked}" "${total_clean}" "${total_flagged}" >>"${tmp}"

mv -f "${tmp}" "${SUMMARY}"