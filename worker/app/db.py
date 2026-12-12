import json, os, subprocess
from datetime import timedelta
from pathlib import Path
from dotenv import load_dotenv
from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool

ROOT = Path(__file__).resolve().parents[2]
load_dotenv(ROOT / ".env")
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://refren:refren@localhost:5432/refren")
VOTE_URL = os.getenv("VOTE_URL", "https://example.invalid/vote")
# A vote round (phase voting/batch2) closes by itself after this many minutes -> phase idle. 0 = never.
VOTE_MAX_MIN = float(os.getenv("VOTE_MAX_MIN", "60"))
DEMO = ROOT / "worker" / "media" / "demo"

pool = ConnectionPool(DATABASE_URL, min_size=1, max_size=8, open=False, kwargs={"row_factory": dict_row})

# Metadata for the demo files we have; any other demo/<name>.mp3 gets title=<name>.
KNOWN = {"aici": ("Aici", "Carla's Dreams x INNA x Irina Rimes x The Motans"),
         "my_favourite_man": ("My Favourite Man", "Irina Rimes"),
         "imperfect": ("Imperfect", "Carla's Dreams"),
         "yalla": ("Yalla", "INNA"),
         "back_to_me": ("Back to Me", "Vanotek feat. Eneli")}


def init():
    pool.open(wait=True)
    with pool.connection() as c:
        c.execute((Path(__file__).parent / "schema.sql").read_text())
        for mp3 in sorted(DEMO.glob("*.mp3")):
            mp4 = mp3.with_suffix(".mp4")
            title, artist = KNOWN.get(mp3.stem, (mp3.stem.replace("_", " ").title(), "Global Records"))
            dur = round(float(subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)])))
            c.execute(
                """insert into songs (id,title,artist,duration_s,audio_path,video_path) values (%s,%s,%s,%s,%s,%s)
                   on conflict (id) do update set title=excluded.title, artist=excluded.artist,
                   duration_s=excluded.duration_s, audio_path=excluded.audio_path, video_path=excluded.video_path""",
                (mp3.stem, title, artist, dur, str(mp3), str(mp4) if mp4.exists() else None))
        # No song picked yet -> show the first one so `song` is never null for the UI.
        c.execute("update app_state set song_id = (select id from songs order by id limit 1) where song_id is null")


def get_phase(c) -> str:
    return c.execute("select phase from app_state").fetchone()["phase"]


def set_phase(phase: str):
    with pool.connection() as c:
        c.execute("update app_state set phase=%s", (phase,))


def expire_vote() -> bool:
    """Close the round if it has been open longer than VOTE_MAX_MIN. Votes stay in the DB (results, learning);
    the next `start` wipes them as usual. Returns True if it closed something."""
    if VOTE_MAX_MIN <= 0:
        return False
    with pool.connection() as c:
        row = c.execute("""update app_state set phase='idle'
                           where phase in ('voting','batch2') and vote_opened_at is not null
                             and vote_opened_at < now() - make_interval(secs => %s)
                           returning song_id""", (VOTE_MAX_MIN * 60,)).fetchone()
    if row:
        print(f"[vote] {row['song_id']}: open > {VOTE_MAX_MIN:g} min -> closed (phase idle)")
    return bool(row)


def build_state() -> dict:
    """Exactly the shape of contract/mock.json."""
    with pool.connection() as c:
        st = c.execute("select phase, song_id, run_id, captions, vote_opened_at from app_state").fetchone()
        song = c.execute("select id,title,artist,duration_s from songs where id=%s", (st["song_id"],)).fetchone()
        hooks = c.execute(
            "select id,song_id,start_s,end_s,score,reason_ro from hooks where song_id=%s order by pos", (st["song_id"],)
        ).fetchall()
        clips = c.execute(
            """select c.id, c.hook_id, c.batch, c.format, c.moment_ro, c.status, c.beats_s,
                      -- ?v=seq: ids repeat across runs, seq doesn't; busts Cloudflare's 4h edge cache
                      '/media/clips/' || c.id || '.mp4?v=' || c.seq || '.' || c.rev as video_url,
                      (select count(*) from votes v where v.clip_id = c.id)::int as votes
               from clips c join hooks h on h.id = c.hook_id
               where h.song_id=%s order by c.batch, c.seq""", (st["song_id"],)).fetchall()
        learn = c.execute(
            "select batch, ranked_clip_ids, text_ro from learnings where song_id=%s order by batch", (st["song_id"],)
        ).fetchall()
    closes = None  # additive field: when the open round auto-closes (ISO, UTC), null if not voting / no limit
    if st["phase"] in ("voting", "batch2") and st["vote_opened_at"] and VOTE_MAX_MIN > 0:
        closes = (st["vote_opened_at"] + timedelta(minutes=VOTE_MAX_MIN)).isoformat()
    return {"phase": st["phase"], "run_id": st["run_id"], "captions": st["captions"], "vote_url": VOTE_URL, "song": song, "hooks": hooks, "clips": clips,
            "learnings": learn, "vote_closes_at": closes}
