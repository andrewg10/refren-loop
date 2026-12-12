"""Batch-1 pipeline: hooks -> shots -> moments -> clip rows (queued) -> render.py renders them."""
import threading, traceback
from psycopg.types.json import Jsonb
from scenedetect import detect, ContentDetector
from . import db, llm, render
from .hooks import find_hooks

FORMATS = ["pov_text", "lyric_slideshow"]
RUNNING = threading.Lock()  # one pipeline at a time; endpoint acquires, run() releases


def detect_shots(video: str) -> list[list[float]]:
    scenes = detect(video, ContentDetector(threshold=27), show_progress=False)
    return [[round(s.get_seconds(), 2), round(e.get_seconds(), 2)] for s, e in scenes]


def pick_shots(shots, start, end, min_len=0.4):
    """Cut-list segments that fall inside [start,end], clipped. Falls back to the whole window."""
    out = [[max(s, start), min(e, end)] for s, e in shots if e > start and s < end]
    out = [x for x in out if x[1] - x[0] >= min_len]
    return out or [[start, end]]


def run(song_id: str):
    try:
        with db.pool.connection() as c:
            song = c.execute("select * from songs where id=%s", (song_id,)).fetchone()
            # wipe previous run of this song (hooks cascade to clips, votes) so the demo can restart
            c.execute("delete from hooks where song_id=%s", (song_id,))
            c.execute("delete from learnings where song_id=%s", (song_id,))
            c.execute("update app_state set phase='rendering', song_id=%s", (song_id,))

        hooks = find_hooks(song["audio_path"], n=3)

        shots = song["shots"]
        if shots is None and song["video_path"]:
            shots = detect_shots(song["video_path"])
            with db.pool.connection() as c:
                c.execute("update songs set shots=%s where id=%s", (Jsonb(shots), song_id))
        shots = shots or []

        hook_rows = [{"id": f"{song_id}_h{i+1}", "start_s": h.start_s, "end_s": h.end_s, "score": h.score,
                      "reason_ro": h.reason_ro} for i, h in enumerate(hooks)]
        moments = llm.write_moments(song, hook_rows, FORMATS)

        with db.pool.connection() as c, c.transaction():
            for i, h in enumerate(hook_rows):
                c.execute("insert into hooks (id,song_id,start_s,end_s,score,reason_ro,pos) values (%s,%s,%s,%s,%s,%s,%s)",
                          (h["id"], song_id, h["start_s"], h["end_s"], h["score"], h["reason_ro"], i))
            n = 0
            for i, h in enumerate(hook_rows):
                for f in FORMATS:
                    n += 1
                    c.execute("insert into clips (id,hook_id,batch,format,moment_ro,shots) values (%s,%s,1,%s,%s,%s)",
                              (f"{song_id}_b1_{n}", h["id"], f, moments[(i, f)],
                               Jsonb(pick_shots(shots, h["start_s"], h["end_s"]))))
        print(f"[pipeline] {song_id}: {len(hook_rows)} hooks, {len(shots)} shots, {n} clips queued")
        render.render_queued(song_id)
    except Exception:
        traceback.print_exc()
        db.set_phase("idle")
    finally:
        RUNNING.release()
