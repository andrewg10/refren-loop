#!/usr/bin/env bash
# (Re)start worker (:8000), web (:3100; 3000 is too often taken by other projects on this Mac) and the Cloudflare tunnel, fully detached:
# own session (setsid), so closing Terminal or ending the Claude session doesn't kill them.
# Logs: worker/worker.log, web/web.log, ops/tunnel.log (gitignored). BUILD=1 ./ops/up.sh rebuilds web first.
set -euo pipefail
cd "$(dirname "$0")/.."
detach() { nohup python3 -c 'import os,sys; os.setsid(); os.execvp(sys.argv[1], sys.argv[1:])' "$@" < /dev/null & }

# build first: a failed build exits here (set -e) and leaves the running web untouched
if [[ "${BUILD:-0}" == 1 || ! -d web/.next ]]; then
  (cd web && npm ci --silent && npm run build >> web.log 2>&1)
fi

pkill -f "uvicorn app.main:app" || true
pkill -f "next start -p 3100" || true
pkill -f "cloudflared tunnel --no-autoupdate run" || true
sleep 1


(cd worker && detach .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 >> worker.log 2>&1)
(cd web && detach npx next start -p 3100 >> web.log 2>&1)
detach ./ops/tunnel.sh >> ops/tunnel.log 2>&1
sleep 5
curl -fsS localhost:8000/api/health && echo "  worker ok"
curl -fsS -o /dev/null localhost:3100/vote && echo "web ok"
curl -fsS -m 5 --retry 6 --retry-all-errors https://refrenloop.ventirastudio.ro/api/health && echo "  tunnel ok" || echo "  tunnel not reachable yet, see ops/tunnel.log"
