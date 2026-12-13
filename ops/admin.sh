#!/usr/bin/env bash
# Operator calls with the admin token from .env (never printed).
#   ./ops/admin.sh start aici        -> POST /api/start {song_id} (cached if already rendered)
#   ./ops/admin.sh fresh aici        -> POST /api/start {song_id, fresh:true} (live render)
#   ./ops/admin.sh phase voting      -> POST /api/phase {phase}
#   ./ops/admin.sh addformat aici festival  -> adds a format to a cached song (3 clips, ~20 s)
#   ./ops/admin.sh reset            -> POST /api/reset: votes wiped, fresh round on the current song, vote open
#   ./ops/admin.sh close            -> closes the vote now (phase idle), votes kept
#   (a round also closes by itself after VOTE_MAX_MIN minutes, default 60; set VOTE_MAX_MIN=0 in .env to disable)
#   ./ops/admin.sh captions off      -> POST /api/settings {captions} (re-renders every clip, ~min)
# Targets the live host (Railway) by default; LOCAL=1 => the Mac worker on localhost:8000. API=<url> overrides both.
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
[ "${LOCAL:-0}" = 1 ] && API=${API:-http://localhost:8000} || API=${API:-https://refrenloop.ventirastudio.ro}
case "${1:-}" in
  start) body="{\"song_id\":\"$2\"}"; set -- start "$2" ;;              # reuses the pre-rendered clips if any
  fresh) body="{\"song_id\":\"$2\",\"fresh\":true}"; set -- start "$2" ;;  # full pipeline (hooks, Claude, render)
  phase) body="{\"phase\":\"$2\"}" ;;
  reset) body="{}" ;;
  close) body="{\"phase\":\"idle\"}"; set -- phase ;;
  addformat) cd worker && exec .venv/bin/python -m app.addformat "$2" "$3" ;;  # e.g. addformat aici festival
  captions) [ "$2" = on ] && v=true || v=false; body="{\"captions\":$v}"; set -- settings ;;  # re-renders all ready clips
  *) echo "usage: $0 start|fresh <song_id> | reset | close | phase <phase> | captions on|off | addformat <song_id> <format>"; exit 1 ;;
esac
curl -sS -X POST "$API/api/$1" -H "content-type: application/json" \
  -H "x-admin-token: $ADMIN_TOKEN" -d "$body"; echo
