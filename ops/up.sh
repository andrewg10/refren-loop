#!/usr/bin/env bash
# (Re)start worker (:8000) + Cloudflare tunnel, detached: they survive closing Terminal.
# Logs: worker/worker.log, ops/tunnel.log (gitignored).
set -euo pipefail
cd "$(dirname "$0")/.."
pkill -f "uvicorn app.main:app" || true
pkill -f "cloudflared tunnel --no-autoupdate run" || true
sleep 1
(cd worker && nohup .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 >> worker.log 2>&1 &)
nohup ./ops/tunnel.sh >> ops/tunnel.log 2>&1 &
sleep 4
curl -fsS localhost:8000/api/health && echo "  worker ok"
curl -fsS -m 5 --retry 6 --retry-all-errors https://refrenloop.ventirastudio.ro/api/health && echo "  tunnel ok" || echo "  tunnel not reachable yet, see ops/tunnel.log"
