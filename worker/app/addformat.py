"""Add one format to a cached song's batch 1 (Claude texts), render only those clips. Live-safe: the other clips
stay ready, the new ones show 'În coadă' / 'Se randează…' until done.
Usage: ./ops/admin.sh addformat aici festival"""
import sys
from psycopg.types.json import Jsonb
from . import db, llm, render
from .pipeline import pick_shots

song_id, fmt = sys.argv[1], sys.argv[2]
assert fmt in llm.FALLBACK, f"format in {list(llm.FALLBACK)}"
db.pool.open(wait=True)
with db.pool.connection() as c:
    song = c.execute("select * from songs where id=%s", (song_id,)).fetchone()
    assert song, "song necunoscut"
    hooks = c.execute("select * from hooks where song_id=%s order by pos", (song_id,)).fetchall()
    have = c.execute("select c.id, c.format from clips c join hooks h on h.id=c.hook_id where h.song_id=%s and c.batch=1",
                     (song_id,)).fetchall()
assert hooks, "rulează întâi ./ops/admin.sh fresh " + song_id
assert all(r["format"] != fmt for r in have), f"{song_id} are deja {fmt}"
n = max(int(r["id"].rsplit("_", 1)[1]) for r in have) if have else 0
moments = llm.write_moments(song, hooks, [fmt])
with db.pool.connection() as c, c.transaction():
    for i, h in enumerate(hooks):
        n += 1
        c.execute("insert into clips (id,hook_id,batch,format,moment_ro,shots) values (%s,%s,1,%s,%s,%s)",
                  (f"{song_id}_b1_{n}", h["id"], fmt, moments[(i, fmt)],
                   Jsonb(pick_shots(song["shots"] or [], h["start_s"], h["end_s"]))))
render.render_queued(song_id)
db.pool.close()
