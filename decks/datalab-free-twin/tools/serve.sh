#!/usr/bin/env bash
# Static preview + optional lead sink proxy note.
# Usage: ./tools/serve.sh [port]
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PORT="${1:-8877}"
cd "$ROOT"
echo "Serving $ROOT at http://127.0.0.1:${PORT}/"
echo "  Bolívar: http://127.0.0.1:${PORT}/territories/bolivar/"
echo "  Mompox:  http://127.0.0.1:${PORT}/territories/mompox/"
echo "Run lead sink in another terminal: node tools/local-lead-sink.mjs"
echo "Then set meta cth-lead-endpoint to http://127.0.0.1:8791/api/territory-lead for cross-origin tests."
exec python3 -m http.server "$PORT" --bind 127.0.0.1