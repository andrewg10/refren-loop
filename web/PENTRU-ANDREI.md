# Pentru Andrei – ca web-ul să meargă la demo

Branch-ul `mario/pentru-andrei` = web-ul lui Mario + tot `main` (worker, ops). Merge curat, `worker/` și `ops/` neatinse. PR: #2.

## 1. Codul pe Mac
```bash
cd refren-loop
git stash            # doar dacă ai modificări necomise
git fetch origin
git checkout mario/pentru-andrei   # după merge în main: git checkout main && git pull
```
`.env` din rădăcină nu e în git, rămâne neatins.

## 2. Worker + tunel
În `.env` (rădăcină) pune `VOTE_URL=https://refrenloop.ventirastudio.ro/vote` (worker-ul îl trimite ca `vote_url` în `/api/state`, citit la pornire).
```bash
./ops/up.sh
curl https://refrenloop.ventirastudio.ro/api/health
```

## 3. Web pe portul 3100
Tunelul trimite tot ce nu e `/api` sau `/media` la `:3100` (din 12 Dec seara; 3000 era luat de alt proiect).
```bash
cd web
echo "NEXT_PUBLIC_API_BASE=https://refrenloop.ventirastudio.ro" > .env.local
npm install
npm run build && npx next start -p 3100      # port 3100; ruleaz-o într-un Terminal separat
```
`NEXT_PUBLIC_*` intră în build: dacă schimbi `.env.local`, refaci `npm run build`.
Fără `.env.local`, web-ul arată datele din `contract/mock.json` (fără video).

## 4. Rutele
- `/vote` – telefonul publicului (swipe, vot = `POST /api/vote`)
- `/wall` – proiectorul (clipuri, QR spre `vote_url`, progres; la `learning`/`batch2` arată rezultatele)
- `/results` – rezultate + batch 2
- Repetiție fără worker: `?faza=voting`, `?faza=learning`, `?faza=batch2` (ex. `/wall?faza=batch2`). Schimbă doar afișajul local.

## 5. Ordinea la demo
```bash
./ops/admin.sh start <song_id>   # randare, apoi trece singur în voting
./ops/admin.sh phase voting      # doar dacă vrei să forțezi
./ops/admin.sh phase learning    # închide votul, face batch 2, trece singur în batch2
```

## 6. Ce să nu schimbi
Cheile din `contract/mock.json` și din `/api/state`: `phase, vote_url, song, hooks, clips, learnings` și în clip `id, hook_id, batch, format, moment_ro, video_url, status, votes`. UI-ul citește exact aceste nume. Câmp nou = îl adaugi + anunți.

## 7. Aprobarea PR-ului în main
Regula: în `main` doar cu aprobarea amândurora.
1. https://github.com/andrewg10/refren-loop/pull/2 → **Files changed** (verifici că `worker/`, `ops/` nu apar ca modificate de Mario).
2. **Review changes → Approve**.
3. **Merge pull request** (sau îi spui lui Mario și face el).

Neverificat de Mario/Claude: build-ul complet al web-ului nu a fost rulat aici; testează `npm run build` o dată înainte de demo.
