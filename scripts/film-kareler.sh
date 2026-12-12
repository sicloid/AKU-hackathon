#!/usr/bin/env bash
# Kullanım: scripts/film-kareler.sh 03 klip.mp4   (veya PNG dizisi klasörü)
# Asıl iş film-kareler.mjs içindedir; böylece Windows, macOS ve Linux'ta aynı çalışır.
set -euo pipefail
cd "$(dirname "$0")/.."
exec node scripts/film-kareler.mjs "$@"
