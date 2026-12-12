@AGENTS.md

# web/ – reguli pentru Claude (Mario)

REFREN Loop, Hackstage. Predare 13 dec, 10:00 (București). Mario face `web/` (Next.js + Tailwind), Andrei face `worker/` și `ops/`.

## Protocol SYNC (obligatoriu)
1. După fiecare `git pull`: citește `docs/SYNC.md` înainte de orice altceva.
2. La fiecare schimbare sau PR în `web/`: scrie în `docs/SYNC.md`, sub „Răspunsuri web” (ce s-a schimbat) sau „Întrebări deschise” (ce îi ceri lui Andrei), cu data și ora (ora României).
3. Nu ștergi ce a scris Andrei. Ce e rezolvat marchezi cu ✓ (dată, cine).
4. Orice schimbare de API: întâi `contract/CONTRACT.md`, apoi o linie în SYNC.md. Web-ul nu redenumește chei.

## Git
- Lucrezi doar în `web/` (+ răspunsuri în `docs/SYNC.md`). Nu atingi `worker/`, `ops/`, `contract/` fără acordul lui Andrei.
- Branch nou din `main` pentru fiecare lucru, PR spre `main`. Merge în `main` doar cu aprobarea lui Mario și a lui Andrei.
- `git pull` înainte de push. Verifică `git log origin/main..<branch>` ca să nu rămână commit-uri pe dinafară.

## Date și API (sursa de adevăr: `contract/CONTRACT.md`)
- `GET /api/state` (polling 1s): `phase, run_id, captions, vote_url, song, hooks, clips, learnings`. Faze: idle → rendering → voting → learning → batch2 (se schimbă singure).
- `POST /api/vote` {clip_id, voter_id}: 409 vot închis, 429 prea repede, 404 clip necunoscut. `voter_id` = uuid din localStorage.
- `video_url` vine cu `?v=<seq>.<rev>`: folosește-l exact cum vine. `captions: false` (implicit) = textul AI NU e ars în video, doar eticheta mică „Fan edit demo · creat cu AI” jos; web-ul pune `moment_ro` peste (`components/MomentOverlay.tsx`). `captions: true` = text ars, fără overlay.
- Piese pre-randate: `aici`, `my_favourite_man`, `imperfect`. Batch 1 = 6 clipuri (pot fi 12 cu 4 formate), batch 2 = 3.
- API implicit pe același domeniu; `NEXT_PUBLIC_MOCK=1` = date din `contract/mock.json` (design offline). Nu mai trebuie `.env.local`.
- Până la primul `/api/state` ecranele arată `LoadingScreen` (`isLoading` în `lib/useRefrenState.ts`).

## Rute
- `/` meniu demo · `/wall` proiector (se schimbă după fază) · `/vote` telefon · `/results` rezultate + batch 2 · `/tokeni` test culori.
- Repetiție fără worker: `?faza=voting|learning|batch2` (doar afișaj local).

## Rulare și test
- Local: `cd web && npm ci && npx next build && npx eslint app lib components`.
- Demo (Mac-ul lui Andrei): `BUILD=1 ./ops/up.sh`. Live: https://refrenloop.ventirastudio.ro/wall, /vote, /results.
- Test fără worker: Playwright cu `/api/state` și `/api/vote` rutate; verifică 1920x1080, 1863x817 (proiector), 1366x768, telefon 390x844.

## Cum răspunzi lui Mario
Română, concluzia întâi, scurt. La începutul mesajului spui dacă ajunge Sonnet sau trebuie Opus.
