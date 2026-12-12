# REFREN Loop (Hackstage 2026)

**Categoria:** Jackpot – conținut automat pentru artiști

> REFREN Loop (Jackpot – conținut automat pentru artiști): un motor de testare creativă pentru piese. Din piesa și materialele video pe care labelul le are deja, găsește cele mai bune 7–15 secunde, scrie „momente” în română și generează într-un minut clipuri TikTok/Reels în stil de fan, fiecare cu o ipoteză clară. Oamenii votează clipurile live de pe telefon, prin QR, iar rezultatele (și, ulterior, statisticile reale de pe platforme) rescriu automat următorul batch. Fără fani AI, fără deepfake, fără conturi false – doar materiale oficiale și aprobarea artistului. Pentru echipele de marketing ale caselor de discuri, artiști și creatori.

**Sala decide ce clip merită postat.**

| | Link |
|---|---|
| **Demo live** | https://refrenloop.ventirastudio.ro (perete: [/wall](https://refrenloop.ventirastudio.ro/wall), vot: [/vote](https://refrenloop.ventirastudio.ro/vote)) |
| **Video demo** | _TODO: link video (se adaugă când e gata)_ |
| **Prezentare** | [docs/pitch/REFREN-Loop-Prezentare.pdf](docs/pitch/REFREN-Loop-Prezentare.pdf) |

Mai multe: [docs/IDEA.md](docs/IDEA.md) · [docs/pitch/](docs/pitch/) · [docs/AI-DECLARATION.md](docs/AI-DECLARATION.md) · [docs/AI-BUILD-LOG.md](docs/AI-BUILD-LOG.md)

## Repo
- `web/` — Next.js + Tailwind (Mario)
- `worker/` — FastAPI + librosa + PySceneDetect + FFmpeg (Andrei)
- `contract/` — data contract + mock.json (frozen at H0.5)

Run worker: `cd worker && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --port 8000 --reload`
DB: `docker compose up -d db`. Secrets only in `.env` (see `.env.example`).
Code written during the event (12-13 Dec 2026). AI tools: Claude (declared in Art. 5.2 doc).
