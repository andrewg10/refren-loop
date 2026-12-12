"""Batch-1 pipeline: hooks -> shots -> moments -> clip rows (queued) -> render.py renders them."""
import os, threading, traceback
from psycopg.types.json import Jsonb
from scenedetect import detect, ContentDetector
from . import db, llm, render
from .hooks import find_hooks

# 6-clip core by default; BATCH1_FORMATS=pov_text,lyric_slideshow,fan_edit,song_when => 12 clips (formats 3-4)
FORMATS = os.getenv("BATCH1_FORMATS", "pov_text,lyric_slideshow").split(",")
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
            c.execute("update app_state set phase='rendering', song_id=%s, run_id=gen_random_uuid()::text", (song_id,))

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
        db.set_phase("voting")  # clips are on the wall: open the vote
    except Exception:
        traceback.print_exc()
        db.set_phase("idle")
    finally:
        RUNNING.release()


def run_batch2(song_id: str):
    """phase 'learning': rank batch-1 by votes -> learning sentence -> 3 clips in the winning format -> 'batch2'."""
    try:
        with db.pool.connection() as c:
            song = c.execute("select * from songs where id=%s", (song_id,)).fetchone()
            ranked = c.execute(
                """select c.id, c.format, c.moment_ro, h.pos as hook_pos,
                          (select count(*) from votes v where v.clip_id=c.id)::int as votes
                   from clips c join hooks h on h.id=c.hook_id
                   where h.song_id=%s and c.batch=1 order by votes desc, c.seq""", (song_id,)).fetchall()
            hooks = c.execute("select * from hooks where song_id=%s order by pos", (song_id,)).fetchall()
            c.execute("delete from clips where batch=2 and hook_id in (select id from hooks where song_id=%s)", (song_id,))
            c.execute("delete from learnings where song_id=%s", (song_id,))
        if not ranked:
            raise RuntimeError("no batch-1 clips")
        # winning format = most total votes (tie -> format of the top clip)
        totals = {}
        for r in ranked:
            totals[r["format"]] = totals.get(r["format"], 0) + r["votes"]
        fmt = max(totals, key=lambda f: (totals[f], f == ranked[0]["format"]))
        learning, moments = llm.write_batch2(song, ranked, fmt, hooks)
        shots = song["shots"] or []
        with db.pool.connection() as c, c.transaction():
            c.execute("insert into learnings (song_id,batch,ranked_clip_ids,text_ro) values (%s,1,%s,%s)",
                      (song_id, Jsonb([r["id"] for r in ranked[:3]]), learning))
            for i, h in enumerate(hooks):
                c.execute("insert into clips (id,hook_id,batch,format,moment_ro,shots) values (%s,%s,2,%s,%s,%s)",
                          (f"{song_id}_b2_{i+1}", h["id"], fmt, moments[i],
                           Jsonb(pick_shots(shots, h["start_s"], h["end_s"]))))
        print(f"[batch2] {song_id}: {fmt}, {len(hooks)} clips queued; learning: {learning}")
        render.render_queued(song_id)
        db.set_phase("batch2")
    except Exception:
        traceback.print_exc()
        db.set_phase("voting")
    finally:
        RUNNING.release()


def resume_after_restart():
    """Worker killed mid-render (up.sh, crash): finish the queued clips and move the phase on, in the background."""
    with db.pool.connection() as c:
        c.execute("update clips set status='queued' where status='rendering'")
        st = c.execute("select phase, song_id from app_state").fetchone()
        n_clips = c.execute("select count(*) as n from clips c join hooks h on h.id=c.hook_id where h.song_id=%s",
                            (st["song_id"],)).fetchone()["n"]
        has_b2 = c.execute("select 1 from clips c join hooks h on h.id=c.hook_id where h.song_id=%s and c.batch=2",
                           (st["song_id"],)).fetchone()
    if st["phase"] not in ("rendering", "learning"):
        return
    if not RUNNING.acquire(blocking=False):
        return

    def work():
        try:
            render.render_queued(st["song_id"])
            # learning died before batch-2 rows existed -> reopen the vote; operator re-runs `phase learning`
            db.set_phase("idle" if not n_clips else "batch2" if st["phase"] == "learning" and has_b2 else "voting")
            print(f"[resume] {st['song_id']}: phase {st['phase']} -> resumed")
        except Exception:
            traceback.print_exc()
        finally:
            RUNNING.release()
    threading.Thread(target=work, daemon=True).start()


def cached(song_id: str) -> bool:
    """Batch 1 of this song already rendered (files on disk) => the demo can reuse it instantly."""
    with db.pool.connection() as c:
        rows = c.execute("""select c.id, c.status from clips c join hooks h on h.id=c.hook_id
                            where h.song_id=%s and c.batch=1""", (song_id,)).fetchall()
    return bool(rows) and all(r["status"] == "ready" and (render.CLIPS / f"{r['id']}.mp4").exists() for r in rows)


def reuse(song_id: str):
    """Fresh round on the cached batch 1: votes, learning and batch 2 wiped, vote open."""
    with db.pool.connection() as c, c.transaction():
        c.execute("""delete from votes where clip_id in (select c.id from clips c join hooks h on h.id=c.hook_id
                     where h.song_id=%s)""", (song_id,))
        c.execute("delete from clips where batch=2 and hook_id in (select id from hooks where song_id=%s)", (song_id,))
        c.execute("delete from learnings where song_id=%s", (song_id,))
        c.execute("update app_state set phase='voting', song_id=%s, run_id=gen_random_uuid()::text", (song_id,))
