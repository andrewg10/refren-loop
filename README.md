# REFREN Loop (Hackstage 2026)
- `web/` — Next.js + Tailwind (Mario)
- `worker/` — FastAPI + librosa + PySceneDetect + FFmpeg (Andrei)
- `contract/` — data contract + mock.json (frozen at H0.5)

Run worker: `cd worker && python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && uvicorn app.main:app --port 8000 --reload`
DB: `docker compose up -d db`. Secrets only in `.env` (see `.env.example`).
Code written during the event (12-13 Dec 2026). AI tools: Claude (declared in Art. 5.2 doc).
