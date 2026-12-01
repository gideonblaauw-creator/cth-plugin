#!/usr/bin/env bash
# Sync datalab-free-twin to /opt/sites/datalab/twins on the Datalab VPS.
# Repo layout: territories/{id}/ + shared/  →  URL layout: /twins/{id}/ + /twins/shared/
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DST="${CTH_DATALAB_TWINS_ROOT:-/opt/sites/datalab/twins}"

mkdir -p "$DST"
rsync -a --delete "${ROOT}/shared/" "${DST}/shared/"
for id in bolivar mompox; do
  rsync -a "${ROOT}/territories/${id}/" "${DST}/${id}/"
  find "${DST}/${id}" -name '*.html' -exec sed -i 's|\..\/\..\/shared/|../shared/|g' {} +
done
find "${DST}" -name '*.js' -exec sed -i 's|\..\/\..\/\..\/shared/|../../shared/|g' {} +
chmod -R a+rX "$DST"
echo "Deployed twins to ${DST}"
