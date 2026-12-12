# Declarație AI / AI declaration (Art. 5.2)
Cod scris în timpul evenimentului (12-13 Dec 2026) cu asistență Claude (Anthropic, Claude Code).

## Biblioteci
FastAPI, uvicorn, psycopg (+pool), python-dotenv, librosa (hook finder, semnal audio, fără AI generativ),
PySceneDetect + OpenCV (detecție cadre), FFmpeg (randare), Pillow (text overlay, font Arial Bold de sistem macOS), Anthropic SDK (texte), Postgres 17, Next.js + Tailwind (web/, Mario).

## Ce este generat de AI
- Textele „moment" în română (pov_text / lyric_slideshow) și propoziția de „learning": generate de Claude via `worker/app/llm.py`,
  cu texte de rezervă scrise de om. În UI trebuie etichetate ca „generat de AI".
- Cod: scris cu Claude Code, revizuit de echipă.

## Ce NU este AI
- Alegerea hook-urilor (librosa: energie, onset, repetiție), tăieturile (PySceneDetect), montajul (FFmpeg), voturile publicului.
- Video și audio sunt materiale oficiale Global Records, folosite doar la eveniment. Fără fani AI, fără deepfake, fără postare automată.
