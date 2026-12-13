#!/usr/bin/env bash
# Starts the Cloudflare named tunnel: https://refrenloop.ventirastudio.ro
#   /api/* and /media/*  -> localhost:8000 (worker)
#   everything else      -> localhost:3100 (web, Mario)
set -euo pipefail
cd "$(dirname "$0")/.."
set -a; . ./.env; set +a
command -v cloudflared >/dev/null || { echo "Install: brew install cloudflared"; exit 1; }
exec cloudflared tunnel --no-autoupdate run --token "$CLOUDFLARE_TUNNEL_TOKEN"
