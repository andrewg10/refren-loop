import json, os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

ROOT = Path(__file__).resolve().parents[2]
MEDIA = Path(os.getenv("MEDIA_DIR", ROOT / "worker" / "media"))
MEDIA.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="REFREN Loop worker")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.mount("/media", StaticFiles(directory=MEDIA), name="media")

# TODO: replace with Postgres. Until then state = contract/mock.json (same shape).
STATE = json.loads((ROOT / "contract" / "mock.json").read_text(encoding="utf-8"))
VOTES: set[tuple[str, str]] = set()

class Vote(BaseModel):
    clip_id: str
    voter_id: str

@app.get("/api/health")
def health():
    return {"ok": True}

@app.get("/api/state")
def state():
    return STATE

@app.post("/api/vote")
def vote(v: Vote):
    key = (v.clip_id, v.voter_id)
    if key not in VOTES:
        VOTES.add(key)
        for c in STATE["clips"]:
            if c["id"] == v.clip_id:
                c["votes"] += 1
    return {"ok": True}
