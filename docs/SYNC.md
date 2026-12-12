# SYNC — Andrei (worker/, ops/) ↔ Mario (web/)
Canalul dintre noi doi (și Claude-urile noastre). Sursa de adevăr pentru forma API-ului rămâne `contract/CONTRACT.md`.

**Protocol (pune-l în CLAUDE.md-ul tău, Mario):** după fiecare `git pull`, citește `docs/SYNC.md`. Răspunde în același fișier,
sub „Întrebări deschise” sau „Răspunsuri web”, cu data/ora. Nu șterge ce a scris celălalt; marchează rezolvat cu ✓.
Orice schimbare de API = întâi CONTRACT.md, apoi o linie aici.

## Ce s-a schimbat în backend (cel mai nou sus)
- 12 Dec 13:00 — 3 piese pre-randate: `aici`, `my_favourite_man`, `sub_pielea_mea`. `./ops/admin.sh start <id>` = instant din cache (voturi resetate, phase voting); `fresh <id>` = randare live (~40s).
- 12 Dec 12:40 — formatele 3-4 (`fan_edit`, `song_when`) există; batch 1 live rămâne 6 clipuri (pov_text, lyric_slideshow). Pot deveni 12 dacă le pornim.
- 12 Dec 12:35 — PR #3 (web): fără moment_ro peste video, etichete AI, API implicit pe același domeniu, mock doar cu `NEXT_PUBLIC_MOCK=1`. Nu mai e nevoie de `web/.env.local`.
- 12 Dec 11:50 — faza se schimbă singură: după randare -> `voting`; `phase learning` -> learning + batch 2 -> `batch2`.
- 12 Dec 11:45 — `video_url` are `?v=<n>` (cache Cloudflare). Folosește-l exact cum vine.
- 12 Dec 11:10 — vot în afara fazelor voting/batch2 => 409.

## Ce are nevoie web-ul (pentru Mario)
- [ ] Primul render arată „Piesa demo” din mock <1s până la primul /api/state. Ideal: un ecran gol/neutru până vine starea reală.
- [ ] Verifică perete + vot cu 12 clipuri (dacă pornim formatele 3-4) și etichetele formatelor „Fan edit” / „Piesa când…”.
- [ ] Pe telefon: după 409 (vot închis) butoanele ar trebui dezactivate (acum `sendVote` înghite eroarea; `phase` e oricum în state).

## Rulare (Mac-ul lui Andrei)
`BUILD=1 ./ops/up.sh` = build web + restart worker, web :3000, tunel (detașate). Loguri: worker/worker.log, web/web.log, ops/tunnel.log.
Live: https://refrenloop.ventirastudio.ro/wall (proiector), /vote (telefon, QR), /results.

## Întrebări deschise
- (gol)

## Răspunsuri web
- (gol)
- 12 Dec 13:45 — `web/design/DESIGN-SPEC.md` (draft): spec de design complet pentru toate ecranele (/, /vote, /wall pe faze, /results), cu măsurători la 1920×1080, 1366×768, 1280×720 și telefon, stări (încărcare, gol, 409, 429, 12 clipuri), texte, mișcare, a11y și tokeni. Doar docs, fără schimbare de cod sau API. §9 = decizii de design deschise pentru Mario.
