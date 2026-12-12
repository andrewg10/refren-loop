#!/usr/bin/env bash
# Operator calls with the admin token from .env (never printed).
#   ./ops/admin.sh start aici        -> POST /api/start {song_id} (cached if already rendered)
#   ./ops/admin.sh fresh aici        -> POST /api/start {song_id, fresh:true} (live render)
#   ./ops/admin.sh phase voting      -> POST /api/phase {phase}
#   ./ops/admin.sh addformat aici festival  -> adds a format to a cached song (3 clips, ~20 s)
#   ./ops/admin.sh captions off      -> POST /api/settings {captions} (re-renders every clip, ~min)
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
case "${1:-}" in
  start) body="{\"song_id\":\"$2\"}"; set -- start "$2" ;;              # reuses the pre-rendered clips if any
  fresh) body="{\"song_id\":\"$2\",\"fresh\":true}"; set -- start "$2" ;;  # full pipeline (hooks, Claude, render)
  phase) body="{\"phase\":\"$2\"}" ;;
  addformat) cd worker && exec .venv/bin/python -m app.addformat "$2" "$3" ;;  # e.g. addformat aici festival
  captions) [ "$2" = on ] && v=true || v=false; body="{\"captions\":$v}"; set -- settings ;;  # re-renders all ready clips
  *) echo "usage: $0 start|fresh <song_id> | phase <phase> | captions on|off | addformat <song_id> <format>"; exit 1 ;;
esac
curl -sS -X POST "http://localhost:8000/api/$1" -H "content-type: application/json" \
  -H "x-admin-token: $ADMIN_TOKEN" -d "$body"; echo
