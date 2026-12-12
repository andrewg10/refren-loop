# Declarație AI / AI declaration (Art. 5.2)
Cod scris în timpul evenimentului (12-13 Dec 2026) cu asistență Claude (Anthropic, Claude Code).

## Biblioteci
FastAPI, uvicorn, psycopg (+pool), python-dotenv, librosa (hook finder, semnal audio, fără AI generativ),
PySceneDetect + OpenCV (detecție cadre), FFmpeg (randare), Pillow (text overlay, font Arial Bold de sistem macOS; textul AI e ars în video doar cu `captions` pornit, altfel clipul poartă eticheta „Fan edit demo · creat cu AI”), Anthropic SDK (texte), Postgres 17, Next.js + Tailwind (web/, Mario).

## Ce este generat de AI
- Textele „moment" în română (pov_text / lyric_slideshow / fan_edit / song_when) și propoziția de „learning": generate de Claude via `worker/app/llm.py`,
  cu texte de rezervă scrise de om. Etichetate „Text generat cu AI" în fiecare clip și în UI (perete, vot, rezultate).
- Cod: scris cu Claude Code, revizuit de echipă.

## Ce NU este AI
- Alegerea hook-urilor (librosa: energie, onset, repetiție), tăieturile (PySceneDetect), tăieturile pe beat din fan_edit (librosa beat tracking), montajul (FFmpeg), voturile publicului.
- Video și audio sunt materiale oficiale Global Records, folosite doar la eveniment. Fără fani AI, fără deepfake, fără postare automată.

## Material folosit (canale oficiale, doar pentru eveniment, neincluse în repo)
- Carla's Dreams x INNA x Irina Rimes x The Motans – „Aici” (Global Records, youtube.com/watch?v=5_OntnWzotQ)
- Irina Rimes – „My Favourite Man” (canalul oficial Irina Rimes, youtube.com/watch?v=WeCckFjG3VU)
- Carla's Dreams – „Imperfect” (canalul oficial Carla's Dreams, youtube.com/watch?v=K9HO23XjfZc)
Descărcate cu yt-dlp. Fișierele stau doar local (worker/media/demo, gitignored).
