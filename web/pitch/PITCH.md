# REFREN Loop – pitch (~90 s) și slide-uri

Sursă: doc „REFREN Loop – pitch și slide-uri” (claude.ai). Ce nu știm e marcat **[DE CONFIRMAT]**: formatul predării, criteriile de jurizare, durata pe scenă, piesa de demo. Presupus: Mario vorbește, Andrei rulează comenzile.

## Pitch (~230 cuvinte, pauza de vot în plus)

**[HOOK – 10 s]** Scoateți telefoanele și scanați codul de pe ecran. În următoarele minute, voi sunteți echipa de social media a unei case de discuri.

**[PROBLEMA – 15 s]** Azi, o piesă se joacă pe TikTok și Reels în câteva secunde. Dar clipurile se aleg după instinct: ce fragment tai, ce text pui pe ecran, în ce format. Postezi, aștepți câteva zile și abia apoi afli ce a mers.

**[CUM FUNCȚIONEAZĂ – 25 s]** REFREN Loop mută testul ăsta în sală, live. Pornim de la videoclipul oficial. O analiză audio, fără AI generativ, găsește cele trei momente cu cea mai multă energie și repetiție, adică refrenele. Pe fiecare montăm automat clipuri verticale, în formate diferite, iar Claude scrie textul de pe ecran, în română, marcat clar ca generat cu AI.

**[DEMO – cue]** Andrei pornește piesa (`./ops/admin.sh start <song_id>`). Peretele trece singur pe vot. „Acum e rândul vostru: inimă dacă l-ați posta, X dacă nu.” Mario arată pe perete liderul cu contur auriu și voturile care cresc.

**[ÎNVĂȚARE + BATCH 2 – 20 s]** Andrei închide votul (`./ops/admin.sh phase learning`). Sistemul citește voturile, spune într-o frază ce a ales sala și face imediat batch 2: trei clipuri noi, în formatul câștigător, pe toate cele trei refrene. Asta e bucla: generezi, testezi pe oameni reali, înveți, generezi mai bine.

**[REZULTAT + ÎNCHIDERE – 20 s]** Citiți de pe ecran: „Ați ales: …” și fraza din „Ce am învățat”. Fără fani false, fără deepfake, fără postare automată. Oamenii decid, AI-ul doar propune. REFREN Loop, de la Ventira Studio. Mulțumim.

**Plan B (worker/Wi-Fi pică):** `/wall?faza=voting`, apoi `?faza=learning` și `?faza=batch2` (doar afișaj local). Textele AI au oricum rezerve scrise de om.

## Slide-uri (7)
Stil: fundal #080808, crem #F0E6D3, un singur accent auriu #C9A96E, violet #9250e8 doar glow. Libre Caslon Text / IBM Plex Mono / Inter, min. 28 px.

| # | Titlu | Mesaj | Vizual |
|---|---|---|---|
| 1 | REFREN Loop | Sala decide ce clip merită postat. | perete cu QR, Ventira Studio jos |
| 2 | Clipurile se aleg după instinct | Feedback-ul vine în zile, după postare. | text: tai → postezi → aștepți zile (ultimul în auriu) |
| 3 | Bucla | Găsim refrenul, facem clipuri, sala votează, sistemul învață. | 4 pași: Hook-uri (librosa) → Clipuri (FFmpeg + texte Claude) → Vot → Batch 2 |
| 4 | Votați acum | Demo live. | QR mare + captură /vote; apoi /wall live |
| 5 | Ați ales | Rezultatul vine din voturi reale. | captură /results batch 1 |
| 6 | Batch 2 | În câteva minute, nu în zile. | captură /results batch 2 |
| 7 | Ce e AI și ce nu | AI scrie doar textele; restul e semnal audio, montaj și oameni. | 2 coloane din docs/AI-DECLARATION.md; jos: Mario (design, web), Andrei (pipeline, worker) |

Opțional slide 8 „Ce urmează” doar dacă juriul punctează viabilitatea **[DE CONFIRMAT, nu avem date de piață]**.
