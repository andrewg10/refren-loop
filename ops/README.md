# ops
- Public URL: https://refrenloop.ventirastudio.ro (Cloudflare named tunnel `refren-loop`)
- Start: `./ops/tunnel.sh` (needs `brew install cloudflared`, and CLOUDFLARE_TUNNEL_TOKEN in .env)
- Routing is set in Cloudflare (remote-managed): /api, /media -> :8000; rest -> :3000
- QR for voting points to https://refrenloop.ventirastudio.ro/vote
- Restart worker + tunnel detached: `./ops/up.sh`
- Operator: `./ops/admin.sh start aici`, `./ops/admin.sh phase voting`
