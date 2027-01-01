#!/usr/bin/env bash
# Public entry point. No Git or network writes.
set -euo pipefail
cd "$(dirname "$0")/.."
exec python3 tools/atlas.py verify "$@"
