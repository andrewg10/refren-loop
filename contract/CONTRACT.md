# REFREN Loop — contract de date (Andrei = API, Mario = UI)
Un singur endpoint de citire pentru perete + vot: `GET /api/state` (polling 1s). Forma = `mock.json`.

## Entități
- song: {id, title, artist, duration_s}
- hook: {id, song_id, start_s, end_s, score(0-1), reason_ro}
- clip: {id, hook_id, batch(1|2), format("pov_text"|"lyric_slideshow"|"fan_edit"|"song_when"|"festival"), moment_ro, video_url, status("queued"|"rendering"|"ready"|"failed"), votes, beats_s}
  - beats_s: number[] (adăugat 12 Dec 14:10) = momentele bătăilor în clip, în secunde de la începutul video-ului (= `video.currentTime`). Gol până e randat clipul.
- learning: {batch, ranked_clip_ids[], text_ro (o frază)}
- phase: "idle" | "rendering" | "voting" | "learning" | "batch2"
- run_id: string, nou la fiecare `/api/start` (și din cache). Schimbat => telefonul uită voturile locale.
- captions: bool. false = textul AI (`moment_ro`) NU e ars în video (video curat, fără etichetă: web-ul etichetează fiecare clip „Text generat cu AI”); true = e ars. Web-ul poate afișa `moment_ro` peste video când e false.
- `POST /api/settings {captions: bool}` (admin token): re-randează toate clipurile ready în fundal (~10 s/clip, piesa curentă prima). `video_url` își schimbă `?v=` când fișierul nou e gata. 409 dacă rulează deja pipeline-ul.

## Scriere
- `POST /api/vote` {clip_id, voter_id} -> {ok}. voter_id = uuid din localStorage, 1 vot/clip/voter. 409 dacă phase nu e voting/batch2, 429 la >10 voturi/10s de la același voter_id, 404 clip necunoscut.
- `POST /api/clips/{clip_id}/edit` {moment_ro, in_s, out_s} (admin token; adăugat 12 Dec 21:15, pentru `/editor`) -> {ok, video_url}. Re-taie un clip `ready` la [in_s, out_s] (secunde în clip, minim 0,5 s) cu textul nou ars în imagine, în fișierul separat `/media/clips/<id>.edit.mp4`. Sincron, ~10 s. NU schimbă `/api/state`, voturile sau `<id>.mp4` (clipul votat). 404 clip necunoscut/nerandat, 422 tăietură în afara clipului, 409 dacă rulează pipeline-ul.
- `/api/start` și `/api/phase` cer header `x-admin-token` (altfel 401); se apelează din `ops/admin.sh`, nu din UI.
- `POST /api/start` {song_id, fresh?} (Andrei, intern) pornește pipeline-ul; fără fresh și cu clipuri gata => le refolosește (vot nou, instant).
- `POST /api/phase` {phase} (Andrei, intern) schimbă faza. "learning" închide votul, scrie learning-ul + 3 clipuri batch 2, apoi trece singur în "batch2". După /api/start + randare, faza trece singură în "voting".

## Date curente
- song_id: `aici`, `my_favourite_man`, `imperfect` (toate pre-randate).
- batch 1 = 3 hook-uri × 2 formate (pov_text, lyric_slideshow) = 6 clipuri; cu BATCH1_FORMATS pot fi 12 (toate 4 formatele).
- batch 2 = 3 clipuri, un hook fiecare, toate în formatul câștigător. learnings[0] = batch 1, text_ro e generat cu AI.
- Clipurile: 1080x1920, ~10.7s, cu sunet. Text AI ars doar cu `captions: true` sau la `festival` (cu „text AI” mic în colț); web-ul arată mereu „Text generat cu AI” lângă fiecare clip.

## Reguli
- UI nu așteaptă: clip.status != "ready" => placeholder. video_url = cale relativă servită de worker (poate avea ?v=..., folosește-o exact cum vine).
- Câmp nou = Andrei adaugă în mock.json + anunță. Mario nu redenumește chei.
