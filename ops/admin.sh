#!/usr/bin/env bash
# Operator calls with the admin token from .env (never printed).
#   ./ops/admin.sh start aici        -> POST /api/start {song_id}
#   ./ops/admin.sh phase voting      -> POST /api/phase {phase}
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
case "${1:-}" in
  start) body="{\"song_id\":\"$2\"}" ;;
  phase) body="{\"phase\":\"$2\"}" ;;
  *) echo "usage: $0 start <song_id> | phase <idle|rendering|voting|learning|batch2>"; exit 1 ;;
esac
curl -sS -X POST "http://localhost:8000/api/$1" -H "content-type: application/json" \
  -H "x-admin-token: $ADMIN_TOKEN" -d "$body"; echo
