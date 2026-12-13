import hmac, os, threading, time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from pathlib import Path
import psycopg
from fastapi import BackgroundTasks, Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from . import db, pipeline, render

MEDIA = Path(os.getenv("MEDIA_DIR", db.ROOT / "worker" / "media"))
(MEDIA / "clips").mkdir(parents=True, exist_ok=True)
ADMIN_TOKEN = os.getenv("ADMIN_TOKEN", "")


def require_admin(x_admin_token: str = Header("")):
    # fail closed: no ADMIN_TOKEN in .env => operator endpoints are disabled
    if not ADMIN_TOKEN or not hmac.compare_digest(x_admin_token, ADMIN_TOKEN):
        raise HTTPException(401, "admin token lipsă/greșit")


PHASES = ("idle", "rendering", "voting", "learning", "batch2")


@asynccontextmanager
async def lifespan(_):
    db.init()
    pipeline.resume_after_restart()
    stop = threading.Event()

    def expiry_loop():  # closes a round left open longer than VOTE_MAX_MIN (checked every 20 s)
        while not stop.wait(20):
            try:
                db.expire_vote()
            except Exception as e:
                print(f"[vote] expiry check failed: {e}")
    threading.Thread(target=expiry_loop, daemon=True).start()
    yield
    stop.set()
    db.pool.close()


app = FastAPI(title="REFREN Loop worker", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.mount("/media", StaticFiles(directory=MEDIA), name="media")


class Vote(BaseModel):
    clip_id: str = Field(max_length=64)
    voter_id: str = Field(min_length=8, max_length=64)


class Start(BaseModel):
    song_id: str
    fresh: bool = False  # false + song already rendered => reuse the cache (instant); true => full pipeline


class Settings(BaseModel):
    captions: bool


class Phase(BaseModel):
    phase: str


class ClipEdit(BaseModel):
    moment_ro: str = Field(min_length=1, max_length=140)
    in_s: float = Field(ge=0)
    out_s: float = Field(gt=0)


# Rate limit per voter_id (NOT per IP: the whole room shares the venue's public IP).
# shortcut: in-memory, single process, keys never pruned; fine for one night, upgrade if we ever scale out.
_hits: dict[str, deque] = defaultdict(deque)
RATE_N, RATE_S = 10, 10.0


def _limited(voter_id: str) -> bool:
    now, q = time.monotonic(), _hits[voter_id]
    while q and now - q[0] > RATE_S:
        q.popleft()
    if len(q) >= RATE_N:
        return True
    q.append(now)
    if len(_hits) > 5000:  # evict idle voters so rotating fake ids can't grow memory forever
        for k in [k for k, d in _hits.items() if not d or now - d[-1] > RATE_S]:
            del _hits[k]
    return False


@app.get("/api/health")
def health():
    return {"ok": True}


@app.get("/api/state")
def state():
    return db.build_state()


@app.post("/api/vote")
def vote(v: Vote):
    if _limited(v.voter_id):
        raise HTTPException(429, "prea multe voturi, încearcă mai târziu")
    db.expire_vote()  # exact cut-off, not up to 20 s late
    try:
        with db.pool.connection() as c:
            if db.get_phase(c) not in ("voting", "batch2"):
                raise HTTPException(409, "votul nu e deschis acum")
            c.execute("insert into votes (clip_id, voter_id) values (%s,%s) on conflict do nothing",
                      (v.clip_id, v.voter_id))
    except psycopg.errors.ForeignKeyViolation:
        raise HTTPException(404, "clip necunoscut")
    return {"ok": True}  # duplicate vote is also ok:true (idempotent), count just doesn't move


@app.post("/api/start", dependencies=[Depends(require_admin)])
def start(body: Start, bg: BackgroundTasks):
    with db.pool.connection() as c:
        if not c.execute("select 1 from songs where id=%s", (body.song_id,)).fetchone():
            raise HTTPException(404, "song necunoscut")
    if not pipeline.RUNNING.acquire(blocking=False):
        raise HTTPException(409, "pipeline deja pornit")
    if not body.fresh and pipeline.cached(body.song_id):
        try:
            pipeline.reuse(body.song_id)
        finally:
            pipeline.RUNNING.release()
        return {"ok": True, "cached": True}
    bg.add_task(pipeline.run, body.song_id)  # releases RUNNING when done
    return {"ok": True}


@app.post("/api/reset", dependencies=[Depends(require_admin)])
def reset():
    """Manual reset: fresh round on the current song's cached batch 1 (votes, learning, batch 2 wiped, vote open,
    new run_id so phones forget their local votes, expiry clock restarts). Same as `start <current song>`."""
    with db.pool.connection() as c:
        song_id = c.execute("select song_id from app_state").fetchone()["song_id"]
    if not pipeline.RUNNING.acquire(blocking=False):
        raise HTTPException(409, "pipeline deja pornit")
    try:
        if not pipeline.cached(song_id):
            raise HTTPException(409, f"{song_id} nu are batch 1 randat: folosește `fresh {song_id}`")
        pipeline.reuse(song_id)
    finally:
        pipeline.RUNNING.release()
    return {"ok": True, "song_id": song_id}


@app.post("/api/settings", dependencies=[Depends(require_admin)])
def settings(body: Settings, bg: BackgroundTasks):
    """captions on/off: re-renders every ready clip in the background (current song first)."""
    if not pipeline.RUNNING.acquire(blocking=False):
        raise HTTPException(409, "pipeline deja pornit")
    with db.pool.connection() as c:
        song_id = c.execute("update app_state set captions=%s returning song_id", (body.captions,)).fetchone()["song_id"]

    def job():
        try:
            render.rerender_ready(song_id)
        finally:
            pipeline.RUNNING.release()
    bg.add_task(job)
    return {"ok": True}


@app.post("/api/clips/{clip_id}/edit", dependencies=[Depends(require_admin)])
def edit_clip(clip_id: str, body: ClipEdit):
    """Editor: re-cut one ready clip (trim + new caption) into its own file. ~10 s, answers when the file is ready.
    Does not change the clip the room votes on (state, votes and <id>.mp4 stay as they are)."""
    with db.pool.connection() as c:
        clip = c.execute(
            """select c.id, c.format, c.shots, h.start_s, h.end_s, s.audio_path, s.video_path, s.shots as song_shots, s.title, s.artist
               from clips c join hooks h on h.id=c.hook_id join songs s on s.id=h.song_id
               where c.id=%s and c.status='ready'""", (clip_id,)).fetchone()
    if not clip:
        raise HTTPException(404, "clip necunoscut sau nerandat")
    if body.out_s - body.in_s < 0.5 or body.out_s > clip["end_s"] - clip["start_s"] + 0.05:
        raise HTTPException(422, "intrare/ieșire în afara clipului (minim 0,5 s)")
    if not pipeline.RUNNING.acquire(blocking=False):  # one ffmpeg at a time: don't slow a batch that is rendering
        raise HTTPException(409, "pipeline deja pornit")
    try:
        out = render.render_edit(clip, body.moment_ro.strip(), body.in_s, body.out_s)
    except Exception:
        raise HTTPException(500, "randarea a eșuat")
    finally:
        pipeline.RUNNING.release()
    return {"ok": True, "video_url": f"/media/clips/{out.name}?v={int(time.time())}"}


@app.post("/api/phase", dependencies=[Depends(require_admin)])
def phase(body: Phase, bg: BackgroundTasks):
    if body.phase not in PHASES:
        raise HTTPException(422, f"phase in {PHASES}")
    if body.phase == "learning":  # closes the vote, builds the learning + batch 2, then -> batch2
        with db.pool.connection() as c:
            song_id = c.execute("select song_id from app_state").fetchone()["song_id"]
        if not pipeline.RUNNING.acquire(blocking=False):
            raise HTTPException(409, "pipeline deja pornit")
        db.set_phase("learning")
        bg.add_task(pipeline.run_batch2, song_id)  # releases RUNNING when done
        return {"ok": True}
    db.set_phase(body.phase)
    return {"ok": True}
