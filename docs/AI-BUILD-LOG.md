# REFREN Loop: cum l-am construit cu Claude (istoric AI)

Export curățat al conversațiilor cu AI din timpul construcției, pentru predarea Hackstage 2026 (12–13 Dec).
Fără parole, chei API, tokenuri, e-mailuri sau numere de telefon. Orele sunt ora României.

## Cum am lucrat

- **Unelte:** Claude Code (Anthropic), într-un proiect cu mai multe fire de lucru (thread-uri) paralele, fiecare pe o sarcină: worker, web, design, pitch, ops, promo. Un coordonator Claude ținea legătura între ele și cu noi.
- **Oamenii:** Andrei (pipeline, worker, ops, decizii de produs) și Mario (design, web). Claude a scris codul; noi am decis ce se construiește, am revizuit și am aprobat fiecare merge.
- **Reguli de lucru pe care i le-am dat lui Claude:**
  - un singur thread modifică codul la un moment dat, fără worktree-uri;
  - fiecare schimbare intră printr-un PR, iar merge-ul se face doar după OK-ul explicit al lui Andrei;
  - secretele stau doar în `.env` (niciodată în repo);
  - canal scris între backend și web în `docs/SYNC.md`, ca Mario și Andrei (și Claude-ul fiecăruia) să nu se calce pe picioare;
  - ideea e blocată pe pass: orice adăugare e o extensie a aceleiași idei, nu altă idee.
- **Ce declarăm:** textele de pe clipuri și fraza de învățare sunt generate de Claude la rulare; restul (refrene, tăieturi, montaj, vot) nu e AI generativ. Detalii în [AI-DECLARATION.md](AI-DECLARATION.md).

## Cronologie

### Sâmbătă dimineață: fundația (10:00–12:00)
- **Contractul de date** (`contract/`) înghețat la H0.5: forma `/api/state`, clipuri, voturi, faze. Web-ul și worker-ul au mers în paralel pe un `mock.json`.
- **Worker** (FastAPI + Postgres): analiză audio cu librosa (energie, onset, repetiție) ca să găsească refrenele; detecție de cadre cu PySceneDetect; randare verticală 9:16 cu FFmpeg; texte „moment” în română de la Claude, cu texte de rezervă scrise de om.
- **Web** (Next.js + Tailwind, Mario): `/vote` pe telefon, `/wall` pentru proiector, `/results`.
- **PR 1–8:** ecranele web, etichetele „Text generat cu AI”, ecran neutru la încărcare, tratarea erorilor 409/429 la vot, `run_id` ca telefoanele să uite voturile vechi la fiecare rundă, spec de design complet, protocolul SYNC.
- **Decizie:** clipurile rulează din cache pentru demo, ca o piesă să nu depindă de rețeaua din sală.

### Prânz: arată ca un reel (12:00–14:00)
- **PR 9:** pachetul de pitch (`docs/pitch/`): script de demo de 4 minute cu planuri de rezervă, outline de slide-uri pe grila de jurizare, întrebări probabile, lista de cadre pentru video.
- **PR 10:** „reel look” pentru clipurile randate.
- **Formatele 3 și 4:** fan edit (montaj pe beat din tot videoclipul) și „Piesa asta când…”. Batch 1 = 3 refrene × formate.
- **Robustețe la randare:** preluare atomică a clipurilor, fișiere temporare per proces, un retry.
- **PR 11–12:** deciziile de design pentru proiector (text minim 28 px, mesaj de reconectare, „Votul s-a închis”), rezultate care încap pe ecrane mici.
- **Captions on/off:** textul AI poate fi ars în video sau afișat peste el în web, cuvânt cu cuvânt pe beat (`beats_s` pe fiecare clip).

### După-amiază: bucla completă și designul final (14:00–17:00)
- **Formatul festival:** tăieturi rapide pe beat, caption mic, badge jos. Stilul a fost măsurat din reel-uri de referință și notat în [REEL-STYLE.md](REEL-STYLE.md).
- **PR 14:** peretele nu mai re-montează video-urile la fiecare vot (cauza sacadărilor, măsurată: 15 re-montări în 20 s). Cardurile stau pe loc, liderul se vede din contur.
- **PR 15–17:** redesign: negru, alb și un singur accent coral; text kinetic fără suprapuneri; clipuri 9:16 în machete de telefon.
- **PR 19–25:** `/live` ca dashboard (voturi, ritm, clasament, lecția AI), bară laterală comună, feed TikTok/Reels/Shorts în telefoane, pagina de deschidere, 4 telefoane pe perete (toate 4 formatele rămân în demo).
- **PR 18:** pachetul de prejurizare (demo de 3 min, Q&A de 2 min, checklist de încărcare).
- **PR 26–27:** categoria blocată pe **Jackpot**, roadmap scris ca extensie a aceleiași idei; batch 2 păstrează stilul formatului câștigător.
- **17:59 — ideea blocată pe pass.** Textul literal e în README și în `docs/pitch/PREJURIZARE.md`. Din acest moment nu am mai schimbat ideea, doar am șlefuit-o.

### Seara: polish, prejurizare, siguranță (17:00–21:00)
- **Cercetare de risc (fără cod):** ce înseamnă shadowban pentru un cont de artist. Concluzie: citirea statisticilor prin API-uri oficiale e sigură; riscul real e conținutul duplicat sau neoriginal. De aici regula: postare doar ca draft, aprobată de un om, niciodată același clip de două ori.
- **PR 28:** video fără efecte (cum e în sursă), caption nou, două piese noi de demo (toate de pe canale oficiale, declarate).
- **PR 29:** web-ul pe portul 3100, tunelul Cloudflare mutat pe noul port.
- **PR 30:** README ca pagină de aterizare pentru juriu. Repo-ul făcut public după un audit de secrete pe tot istoricul (curat).
- **PR 31:** captions în stil reel de festival: font TikTok Sans inclus în repo, layout POV, mai mic la cererea lui Andrei.
- **PR 32–33:** `/editor`: editor tip timeline (filmstrip, waveform, zoom, snap pe beat, undo) și re-randare reală printr-un endpoint nou. Rolul în produs: un om retușează clipul înainte de aprobarea artistului.
- **Decizie (refuzată conștient):** nu am construit import de reel-uri externe. Ar fi ieșit din ideea blocată și ar fi adus exact riscul de conținut neoriginal.

### Noaptea: livrare (21:00–)
- **PR 34, 36:** două video-uri promo făcute în Remotion (cod, configurabile), cu muzică oficială și efecte sonore sintetizate, tăieturi pe beat.
- **PR 35:** votul se închide singur după o oră (configurabil) + comenzi de admin `reset` / `close`.
- **PR 37:** Dockerfile-uri pentru deploy pe Railway (worker + web), ca demo-ul să nu mai depindă de laptop.
- **Măsurători din demo-ul live:** ~30 s de la piesă la primele 6 clipuri, ~16 s de la închiderea votului la batch 2.
- **Predare:** prezentarea PDF (`docs/pitch/REFREN-Loop-Prezentare.pdf`) și acest istoric.

## Toate PR-urile

| # | Ce | Merged |
|---|---|---|
| 1 | web: ecrane telefon, perete și rezultate | da |
| 2 | Web (Mario): /vote, /wall, /results | da |
| 3 | web: etichete AI, fără text dublat peste video, API same-origin | da |
| 4 | Rezultate fără suprapuneri pe proiector | da |
| 5 | Pitch + outline slide-uri | da |
| 6 | web: ecran neutru la încărcare, /vote tratează 409/429 | da |
| 7 | web/CLAUDE.md: protocolul SYNC + reguli pentru Claude | da |
| 8 | Spec de design web + run_id pe telefon | da |
| 9 | docs/pitch: script demo, slide-uri, Q&A, listă cadre video | da |
| 10 | Reel look pentru clipurile randate | da |
| 11 | Decizii de design aplicate (proiector, reconectare) | da |
| 12 | Rezultate: text care scade pe ecrane mici | da |
| 13 | web: text AI peste clipurile noi | închis, nemerged |
| 14 | /wall: carduri video stabile la vot | da |
| 15 | web: proiector ≥28 px, text kinetic, un singur accent | da |
| 16 | web: clipuri 9:16 în machetă de telefon | da |
| 17 | web: redesign negru, alb, coral | da |
| 18 | docs: pachet prejurizare | da |
| 19 | web: bandă de hook-uri, /live, /raport | da |
| 20 | web: /live ca dashboard | da |
| 21 | web: bară laterală comună | da |
| 22 | web: feed TikTok/Reels/Shorts în telefoane | da |
| 23 | web: pagina de deschidere | da |
| 24 | web: 4 telefoane pe perete | da |
| 25 | web: Acasă pe paleta aplicației | da |
| 26 | docs: categoria Jackpot + roadmap | da |
| 27 | worker: batch 2 respectă stilul formatului câștigător | da |
| 28 | Video fără efecte, caption nou, piese noi de demo | da |
| 29 | ops: web pe portul 3100 | da |
| 30 | docs: README pentru juriu | da |
| 31 | Captions în stil reel de festival (TikTok Sans) | da |
| 32 | web: /editor timeline | da |
| 33 | editor v2 + re-randare reală | da |
| 34 | promo: două video-uri în Remotion | da |
| 35 | Votul se închide singur + admin reset/close | da |
| 36 | video: muzică și efecte pentru promo | da |
| 37 | Deploy Railway: Dockerfile worker + web | da |

## Ce am decis noi, nu AI-ul

- Ideea, categoria și blocarea ei pe pass.
- Ce am tăiat: avatare, voce generată, fani generați, postare automată, import de reel-uri externe.
- Paleta (negru, alb, coral), 4 formate în demo, captions pornite în demo.
- Fiecare merge în `main`.
