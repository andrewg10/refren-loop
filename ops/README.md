# ops
- Public URL: https://refrenloop.ventirastudio.ro (Cloudflare named tunnel `refren-loop`)
- Start: `./ops/tunnel.sh` (needs `brew install cloudflared`, and CLOUDFLARE_TUNNEL_TOKEN in .env)
- Routing is set in Cloudflare (remote-managed): /api, /media -> :8000; rest -> :3100
- QR for voting points to https://refrenloop.ventirastudio.ro/vote
- Restart worker + tunnel detached: `./ops/up.sh`
- Operator: `./ops/admin.sh start aici`, `./ops/admin.sh phase voting`, `./ops/admin.sh reset` (fresh vote, current song), `./ops/admin.sh close` (close vote now). A round auto-closes after `VOTE_MAX_MIN` (default 60) minutes.
