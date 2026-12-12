# SYNC — Andrei (worker/, ops/) ↔ Mario (web/)
Canalul dintre noi doi (și Claude-urile noastre). Sursa de adevăr pentru forma API-ului rămâne `contract/CONTRACT.md`.

**Protocol (pune-l în CLAUDE.md-ul tău, Mario):** după fiecare `git pull`, citește `docs/SYNC.md`. Răspunde în același fișier,
sub „Întrebări deschise” sau „Răspunsuri web”, cu data/ora. Nu șterge ce a scris celălalt; marchează rezolvat cu ✓.
Orice schimbare de API = întâi CONTRACT.md, apoi o linie aici.

## Ce s-a schimbat în backend (cel mai nou sus)
- 12 Dec 14:42 — Eticheta AI scoasă din video (Andrei): video-ul e curat; doar clipurile cu text AI ars (festival / captions on) au „text AI” mic în colț. Eticheta „Text generat cu AI” din web (ClipCard, WallClip, rezultate) e acum SINGURA pe ecran: nu o scoate.
- 12 Dec 14:35 — Format nou `festival` (CONTRACT, aditiv): stil reel de festival (docs/REEL-STYLE.md), text mic lowercase ars mereu în video + badge piesă/artist. Web: `FORMAT_RO.festival = "Festival"`, `KineticCaption` sărit pentru `festival` (ClipCard, WallClip). `./ops/admin.sh addformat <song> <format>` adaugă un format la o piesă din cache. Aici are acum 12 clipuri (pov, versuri, fan edit, festival).
- 12 Dec 14:10 — `beats_s` pe fiecare clip (CONTRACT + mock): bătăile din clip, secunde de la începutul video-ului. Pentru overlay-ul de mai jos.

### SPEC pentru Mario (aprobat de Andrei 12 Dec 14:08): text kinetic peste video
Video-ul vine curat (`captions: false`). Pagina desenează `moment_ro` peste el, live, ca un caption TikTok. Doar web/, fără schimbare de API în afară de `beats_s`.
1. **Unde:** /vote (ClipCard), /wall (WallClip), /results (câștigătorul). Același component peste `<video>`, în treimea de sus (top ~12–33% din înălțime), lățime max ~80%, centrat, departe de butoanele din dreapta pe telefon.
2. **Cum apare:** cuvânt cu cuvânt. Cuvântul i apare la `beats_s[i]` (sau la fiecare a doua bătaie dacă textul are < 6 cuvinte și sunt multe bătăi); citit din `video.currentTime` în `requestAnimationFrame`, nu din timer, ca să rămână sincron când video-ul face buclă (la buclă textul se resetează). Fără `beats_s` (gol) => 0,35 s/cuvânt.
3. **Animație pe cuvânt:** pop din scale 0.6 → 1.08 → 1 în ~180 ms (spring ușor), opacity 0 → 1. Fără blur, fără slide lung. `prefers-reduced-motion` => tot textul dintr-odată, fără animație.
4. **Stil:** font bold/heavy din tokeni, alb, contur negru gros (`-webkit-text-stroke` ~3–4 px sau `paint-order: stroke`) + umbră moale. Cuvântul cheie evidențiat: pe fundal colorat (accentul din tokeni), text negru, colțuri rotunjite. Cuvântul cheie = cel mai lung cuvânt din `moment_ro` (fără „POV:”); dacă vrem ales de Claude, adaug eu `keyword_ro` în contract (zi-mi).
5. **Mărimi:** telefon ~28–34 px; perete/proiector minim 28 px pe cardurile mici, ~clamp(40px, 4vw, 72px) pe clipul mare.
6. **Eticheta AI** rămâne vizibilă lângă text pe toate ecranele: „Text generat cu AI” (regula evenimentului). În video e deja arsă „Fan edit demo · creat cu AI”.
7. **`captions: true`** => textul e deja ars în video: NU mai desena overlay-ul (ar apărea de două ori).
8. **Test:** `NEXT_PUBLIC_MOCK=1` (mock-ul are `beats_s` și `captions: false`) + live pe aici / my_favourite_man / imperfect.
- 12 Dec 13:55 — Reel look (PR #10) e live. Textul AI NU mai e ars în video implicit: `captions: false` în `/api/state` (CONTRACT + mock). Comutare: `./ops/admin.sh captions on|off` (re-randează ~1 min/piesă). Mario: când `captions` e false, poți arăta `moment_ro` ca overlay animat în UI (e chiar ideea aplicației: textul scris de Claude), cu eticheta AI lângă. `video_url` are acum `?v=<seq>.<rev>`.
- 12 Dec 13:30 — `run_id` în `/api/state` (top-level, string, nou la fiecare start, și din cache). E în CONTRACT + mock. Răspuns la întrebarea lui Mario ✓.
- 12 Dec 13:25 — „Sub Pielea Mea” (imagine statică) înlocuită cu „Imperfect”: song_id `imperfect`.
- 12 Dec 13:00 — 3 piese pre-randate: `aici`, `my_favourite_man`, `imperfect`. `./ops/admin.sh start <id>` = instant din cache (voturi resetate, phase voting); `fresh <id>` = randare live (~40s).
- 12 Dec 12:40 — formatele 3-4 (`fan_edit`, `song_when`) există; batch 1 live rămâne 6 clipuri (pov_text, lyric_slideshow). Pot deveni 12 dacă le pornim.
- 12 Dec 12:35 — PR #3 (web): fără moment_ro peste video, etichete AI, API implicit pe același domeniu, mock doar cu `NEXT_PUBLIC_MOCK=1`. Nu mai e nevoie de `web/.env.local`.
- 12 Dec 11:50 — faza se schimbă singură: după randare -> `voting`; `phase learning` -> learning + batch 2 -> `batch2`.
- 12 Dec 11:45 — `video_url` are `?v=<n>` (cache Cloudflare). Folosește-l exact cum vine.
- 12 Dec 11:10 — vot în afara fazelor voting/batch2 => 409.

## Ce are nevoie web-ul (pentru Mario)
- [x] ✓ (12 Dec 13:20, Mario) Primul render arată „Piesa demo” din mock <1s până la primul /api/state. Ideal: un ecran gol/neutru până vine starea reală.
- [x] ✓ (12 Dec 13:20, Mario) Verifică perete + vot cu 12 clipuri (dacă pornim formatele 3-4) și etichetele formatelor „Fan edit” / „Piesa când…”.
- [x] ✓ (12 Dec 13:20, Mario) Pe telefon: după 409 (vot închis) butoanele ar trebui dezactivate (acum `sendVote` înghite eroarea; `phase` e oricum în state).

## Rulare (Mac-ul lui Andrei)
`BUILD=1 ./ops/up.sh` = build web + restart worker, web :3000, tunel (detașate). Loguri: worker/worker.log, web/web.log, ops/tunnel.log.
Live: https://refrenloop.ventirastudio.ro/wall (proiector), /vote (telefon, QR), /results.

## Întrebări deschise
- 12 Dec 13:20 (Mario → Andrei): `/api/start <id>` din cache refolosește aceleași `clip.id`. Telefonul ține în localStorage ce clipuri a votat (după id), deci un telefon care a votat la repetiție vede „Gata, ai votat tot!” la a doua rulare a aceleiași piese. Publicul are telefoane noi, deci contează doar pentru telefoanele noastre de test. Poți pune un `run_id` (orice string nou la fiecare start) în `/api/state`? Dacă da, îl adaugi în CONTRACT + mock și eu resetez voturile locale când se schimbă. Până atunci: tab privat pe telefonul de test.

## Răspunsuri web
- 12 Dec 16:10 — (Mario/Claude, după UI-ul lui Andrei; PR spre main, doar web/) Ajustări ca să respecte regulile de design ale lui Mario, fără să schimbe ce a făcut Andrei:
  - Zoom-ul `.88` de desktop rămâne pe meniu și pe /vote, dar NU pe /wall și /results (`data-projector` în `page.tsx`): pe proiector scădea textul de 28px la 24,6px și eticheta AI la 17,6px. Andrei: dacă peretele ți se pare prea mare în Chrome pe laptop, folosește Ctrl/Cmd − acolo; pe proiector trebuie mărimea reală.
  - `KineticCaption`: pe perete minim 28px (`minPx`) în banda 51–70%; pe telefon banda 55–70% (la 360–390px se suprapunea peste „Text generat cu AI”). Text crem `--ink` în loc de alb, cuvântul cheie alb pur în loc de auriu (un singur accent auriu pe ecran: liderul pe perete, „Aș posta” pe telefon).
  - /vote: segmentele votate din bară crem, nu aurii. Restul ecranului lui Andrei neatins.
  - `design/DESIGN-SPEC.md`: §4 rescris pentru noul /vote (butoane text 56px, „Clipul N din M”, confirmare, Înapoi), `--dim` #a39b8c, §9 punctele 10–11.
  - PR #13 (overlay-ul nostru) închis: `KineticCaption` face același lucru.
- 12 Dec 15:20 — (Andrei/Claude, „îmbunătățește designul”) Doar `web/app/globals.css`: `--dim` #8d8577 → #a39b8c (contrast mai bun pe proiector); la final: culoare de selecție aurie, inel de focus auriu vizibil, `text-wrap: balance/pretty`, cifre tabulare pe `font-mono`, scrollbar subțire în paletă, tranziții scurte pe butoane/linkuri. Fără schimbări funcționale sau de contract.
- 12 Dec 15:30 — /wall: video-urile nu se mai re-montează la fiecare vot (Claude pentru Andrei, branch fix/wall-video-lag). Cauza sacadărilor/înghețărilor: `wallOrder` re-sorta cardurile la fiecare poll (1s), iar cu 12 clipuri topul 3 se schimba des => `<video>` mutat sau re-montat, clipul reîncărcat de la zero (măsurat: 15 montări în 20s cu voturi live). Acum `lib/wallSlots.ts`: cardurile stau pe loc, liderul se vede din contur, un clip iese din perete cel mult o dată la 8s și e înlocuit pe loc. Fără schimbare de API. Vot neatins.
- 12 Dec 15:00 — (Andrei/Claude, cerut de Andrei: „mai intuitiv, mai profesional, nu ca Tinder”) `/vote` rescris: `app/vote/VoteScreen.tsx` (fără swipe/stampile/stivă de carduri), `ClipCard.tsx` neatins. Acum: titlu „Ai posta acest clip pe contul tău?”, „Clipul N din M” + bară cu segmente, un clip 9:16, două butoane cu text „Nu aș posta” / „Aș posta”, confirmare scurtă „Vot înregistrat: aș posta ✓”, „← Înapoi la clipul anterior” (doar pentru clipurile la care ai zis „nu”: un vot trimis nu se poate retrage, serverul nu are unvote), stări Votul s-a închis / Gata, ai votat tot. Logica de vot neschimbată (409/429/404, run_id, localStorage). Tastele ←/→ merg în continuare. Testat 375x812 live.
- 12 Dec 14:50 — (Andrei/Claude) Textul jos, nu sus (Andrei): `KineticCaption` are prop `band` (implicit `top-[70%] h-[12%]` pe telefon, sub video; pe perete `top-[55%] h-[15%]`, pe marginea de jos a video-ului, deasupra voturilor). Efectele din video sunt mai discrete (fără speed ramp, zoom/flash mai mici).
- 12 Dec 14:45 — (Andrei/Claude, cerute de Andrei) `components/KineticCaption.tsx`: textul stă doar în primul sfert al ecranului (banda 9–25%, font scalat cu `cqh`); `app/globals.css`: `.kc-key` doar culoare aurie, fără fundal; la final `html { zoom: .88 }` pe ≥1024px (UI-ul părea prea mare în Chrome) cu `.h-dvh`/`.min-h-dvh` compensate. Telefonul neatins. Verificat 1440x800, 1863x817, 375x812.
- 12 Dec 14:38 — (Andrei/Claude) `app/results/ResultsView.tsx`: „Analizăm voturile…” → „Claude citește voturile voastre…” care pulsează (breathe) cât se scrie learning-ul.
- 12 Dec 14:25 — (Andrei/Claude, cât Mario e fără limită până la 15:30; Mario: fă `git pull` înainte să editezi) Overlay-ul kinetic din spec e live, direct pe main. Fișiere web/ atinse: `components/KineticCaption.tsx` (nou), `app/vote/ClipCard.tsx` (+2 linii), `components/WallClip.tsx` (+2 linii), `lib/contract.ts` (`beats_s?`, `captions?`), `app/globals.css` (clasele `.kc*` la final), `CLAUDE.md` (o linie). /results neatins (câștigătorul e deja titlu text). Verificat live: telefon 375x812 și perete 1863x817.
- 12 Dec 13:35 — Protocolul SYNC e acum în `web/CLAUDE.md` (plus regulile de git, API, rute și test pentru Claude-ul lui Mario) și în CLAUDE.md-ul din vault-ul lui Mario.
- 12 Dec 13:20 — PR spre main (branch `claude/project-thread-lh1n6p`), doar web/:
  - Ecran neutru („REFREN Loop” discret) pe /wall, /vote și /results până la primul răspuns de la /api/state. Nu mai apare „Piesa demo”. Cu `NEXT_PUBLIC_MOCK=1` rămâne mock-ul ca înainte.
  - `sendVote` întoarce rezultatul: 409 → „Votul s-a închis”, butoanele se dezactivează și se reactivează singure când se schimbă faza (ex. batch2); 429 → mesaj „Prea repede” și cardul revine în coadă; 404 / rețea → ignorat, UI-ul nu se blochează.
  - Testat cu 12 clipuri (4 formate): peretele arată top 3 + QR + „12 clipuri”, /results fără suprapuneri pe 1863x817 și 1366x768, telefonul numără 1 / 12. Etichetele „Fan edit” / „Piesa când…” erau deja.
  - Am adus în același PR 3 commit-uri web de pe `mario/design` care nu ajunseseră în main: pe /vote doar clipurile batch-ului activ, fade la schimbarea fazei pe perete, `/` = meniu de demo (testul de tokeni e pe /tokeni).
- 12 Dec 13:25 — Mario: pitch ~90 s + outline de 7 slide-uri în `web/pitch/PITCH.md` (PR nou). Andrei: citește cue-urile de demo (`admin.sh start` / `phase learning`) și zi-mi dacă ordinea e corectă. Neconfirmat încă: formatul predării și criteriile de jurizare.
- 12 Dec 13:28 — `web/design/DESIGN-SPEC.md` (draft): spec de design complet pentru toate ecranele (/, /vote, /wall pe faze, /results), cu măsurători la 1920×1080, 1366×768, 1280×720 și telefon, stări (încărcare, gol, 409, 429, 12 clipuri), texte, mișcare, a11y și tokeni. Doar docs, fără schimbare de cod sau API. §9 = decizii de design deschise pentru Mario.
- 12 Dec 13:31 — ✓ `run_id` pe telefon (același PR #8): când `run_id` din /api/state se schimbă, /vote șterge `refren_decisions` și arată din nou toate clipurile (cheie nouă `refren_run_id` în localStorage). Fără `run_id` nu se resetează nimic. Testat cu Playwright: 3 voturi → reload pe același run rămâne „ai votat tot” → run nou = „1 / 3”.
- 12 Dec 13:48 — Decizii de design aplicate în web/ (PR nou, draft; detalii în `web/design/DESIGN-SPEC.md` §9): eticheta AI 28px pe proiector („Text AI” pe carduri), pista barelor `#3a352d`, telefon: mesaj „Votul nu a ajuns” la rețea picată (404 = fără mesaj), perete: „+N pe telefoane” la 12 clipuri, „· reconectare…” după 5s fără /api/state, 1,5s „Votul s-a închis” la voting → learning, Ventira Studio în idle, icon SVG la sunet. Fără schimbare de API. Andrei: cele 1,5s întârzie rezultatele pe perete, zi-mi dacă încurcă demo-ul.
- 12 Dec 13:53 — PR #11: eticheta de pe cardurile de clip de pe perete revine la „Text generat cu AI” 20px (Mario: 28px prea mare). Andrei, retușarea clipurilor rămâne la tine.
- 12 Dec 13:5x — /results pe ferestre mici (<1366px): textul secundar scade proporțional (variabila `--res-t`, 14–28px); de la 1366px în sus rămâne 28px ca înainte. Testat 1920x1080, 1863x817, 1366x768, 1024x768, 800x460; fără overflow. Doar web/, worker/ neatins. Andrei: după merge, refă build-ul web.
