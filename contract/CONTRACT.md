# REFREN Loop — contract de date (Andrei = API, Mario = UI)
Un singur endpoint de citire pentru perete + vot: `GET /api/state` (polling 1s). Forma = `mock.json`.

## Entități
- song: {id, title, artist, duration_s}
- hook: {id, song_id, start_s, end_s, score(0-1), reason_ro}
- clip: {id, hook_id, batch(1|2), format("pov_text"|"lyric_slideshow"|"fan_edit"|"song_when"), moment_ro, video_url, status("queued"|"rendering"|"ready"|"failed"), votes}
- learning: {batch, ranked_clip_ids[], text_ro (o frază)}
- phase: "idle" | "rendering" | "voting" | "learning" | "batch2"

## Scriere
- `POST /api/vote` {clip_id, voter_id} -> {ok}. voter_id = uuid din localStorage, 1 vot/clip/voter. 409 dacă phase nu e voting/batch2.
- `POST /api/start` {song_id, fresh?} (Andrei, intern) pornește pipeline-ul; fără fresh și cu clipuri gata => le refolosește (vot nou, instant).
- `POST /api/phase` {phase} (Andrei, intern) schimbă faza. "learning" închide votul, scrie learning-ul + 3 clipuri batch 2, apoi trece singur în "batch2". După /api/start + randare, faza trece singură în "voting".

## Reguli
- UI nu așteaptă: clip.status != "ready" => placeholder. video_url = cale relativă servită de worker (poate avea ?v=..., folosește-o exact cum vine).
- Câmp nou = Andrei adaugă în mock.json + anunță. Mario nu redenumește chei.
