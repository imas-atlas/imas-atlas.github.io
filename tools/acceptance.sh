#!/usr/bin/env bash
# Keep the documented entry point. Only package and test locally.
set -euo pipefail
cd "$(dirname "$0")/.."
exec python3 tools/acceptance.py "$@"
