#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
YAML="$ROOT/decks/datathon-2027-ibague/deck.yaml"
"$ROOT/tools/reveal/outline.sh" --force "$YAML"
chmod +x "$ROOT/decks/datathon-2027-ibague/review/apply-deck-patches.sh"
"$ROOT/decks/datathon-2027-ibague/review/apply-deck-patches.sh"
"$ROOT/tools/reveal/build.sh" datathon-2027-ibague
# PDF/lint use dist/ (gitignored)
cp "$ROOT/decks/datathon-2027-ibague/assets/datathon-skin.css" "$ROOT/decks/datathon-2027-ibague/dist/assets/"