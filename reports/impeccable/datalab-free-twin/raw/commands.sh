#!/usr/bin/env bash
# Record of commands run — Impeccable tryout 2026-12-03 (FREE parts only)
set -euo pipefail
REPO=/agent/repos/cth-plugin
DECK="$REPO/decks/datalab-free-twin"
IMPECCABLE_SHA=6b1eed9ab0ee4ae3b7257ed11024c70f91d5c607
CLI="node /tmp/impeccable/cli/bin/cli.js"  # same commit as tools/impeccable/PINNED-SHA.txt

cd "$DECK"
node tools/proxy-server.mjs &  # tmux session datalab-twin-server in this run
sleep 2

$CLI detect --json \
  "$DECK/territories/bolivar/index.html" \
  "$DECK/territories/mompox/index.html" \
  "$DECK/territories/mompox/gemelo-3d/index.html" \
  > "$REPO/reports/impeccable/datalab-free-twin/raw/detect-source.json" || true

$CLI detect --json --viewport 1280x720 \
  "http://127.0.0.1:8877/territories/bolivar/" \
  "http://127.0.0.1:8877/territories/mompox/" \
  "http://127.0.0.1:8877/territories/mompox/gemelo-3d/" \
  > "$REPO/reports/impeccable/datalab-free-twin/raw/detect-url-1280x720.json" || true

$CLI detect --list-rules | head -40

# Proof frames (Playwright installed under /tmp/playwright-run — not committed)
NODE_PATH=/tmp/playwright-run/node_modules node "$REPO/reports/impeccable/datalab-free-twin/capture-shots.mjs"