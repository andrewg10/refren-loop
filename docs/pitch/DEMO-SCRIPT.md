# Demo live — 4:00 fix (13 Dec, de la 11:00)

Juriul notează DOAR demo-ul live. Grilă 1–4, premiu doar peste 2,5. Impact 30 · Funcționalitate 25 · Originalitate 20 · Aplicabilitate 15 · Prezentare 10.
Roluri (din `web/pitch/PITCH.md`): **Mario vorbește, Andrei rulează comenzile și ține cronometrul.** Marcat **[GHICIT]** = nemăsurat, de verificat la repetiție.

## Regula de aur
Votul se deschide **înainte** de prima propoziție. Fiecare secundă în care juriul are telefonul în mână și nu poate vota e pierdută. Peretele ESTE slide-ul principal; nu ieșim din el decât la final.

## Piesa: `aici`
Carla's Dreams x INNA x Irina Rimes x The Motans – „Aici”. 4 artiști Global Records într-o singură piesă, în fața CEO-ului Global Records. Rezervă: `my_favourite_man`. **[DE CONFIRMAT la repetiție: care piesă are cele mai bune 6 clipuri pe proiector.]**

## Pre-flight (10:30, înainte să urcăm)
Laptop pe **hotspot propriu**, nu pe Wi-Fi-ul sălii. Telefoanele publicului merg pe date mobile, deci depind doar de tunel.
```bash
./ops/up.sh                                   # worker + web + tunel, toate 3 „ok”
curl -s https://refrenloop.ventirastudio.ro/api/health
./ops/admin.sh start aici                     # repetiție: votează de pe 1 telefon, apoi:
./ops/admin.sh phase learning                 # cronometrează cât durează până la batch2  [GHICIT: 20–40 s]
```
- Taburi în browser, în ordinea asta: (1) slide 1–2, (2) `/wall` fullscreen, (3) `/results` (doar rezervă; peretele trece singur pe rezultate în faza learning), (4) slide-urile de final, (5) **video de rezervă** descărcat local (nu YouTube).
- Terminal deschis în folderul repo, cu `./ops/admin.sh start aici` deja tastat, fără Enter.
- Proiectorul în oglindire, zoom browser verificat: QR-ul se scanează de la rândul juriului (testează de la 4–5 m).
- Telefoanele noastre: NU votăm pe scenă. 12 jurați + sala sunt suficienți, iar un jurat care vede că ne votăm singuri ne taie la Funcționalitate.

## Scriptul (Mario vorbește, Andrei execută)

| Timp | Pe ecran | Andrei face | Mario spune |
|---|---|---|---|
| **-0:20** (în timp ce ne conectăm) | tab 2 `/wall` | `./ops/admin.sh start aici` (Enter). Votul e deschis, peretele arată QR + 6 clipuri. | — |
| **0:00–0:15** HOOK | `/wall` cu QR | — | „Scoateți telefoanele și scanați codul de pe ecran. Pentru următoarele patru minute, voi sunteți echipa de social media a Global Records.” |
| **0:15–0:45** PROBLEMA (Impact) | `/wall`, clipurile rulează | — | „O piesă nouă trăiește sau moare în primele zile pe TikTok și Reels. Dar fragmentul, textul de pe ecran și formatul se aleg după instinct. Postezi, aștepți câteva zile, abia apoi afli ce a mers. Pentru o casă de discuri cu zeci de lansări pe an, asta înseamnă zeci de pariuri pe orb.” **[GHICIT: „zeci de lansări pe an” — Andrei verifică numărul real GR sau spunem „fiecare lansare”.]** |
| **0:45–1:30** CUM MERGE (Funcționalitate) | `/wall`, indicați un clip | — | „Ce vedeți e real, făcut azi-noapte din videoclipul oficial «Aici». O analiză audio găsește cele trei momente cu cea mai multă energie și repetiție, adică refrenele. Pe fiecare, sistemul taie automat clipuri verticale în două formate: POV și lyric slideshow. Claude scrie doar textul de pe ecran, în română, marcat «Text generat cu AI». Votați: inimă dacă l-ați posta, X dacă nu.” |
| **1:30–2:05** VOTUL LIVE | liderul cu contur auriu, voturile cresc | Se uită la numărul de voturi. Dacă sunt **< 5 voturi**, ridică 5 degete către Mario (= mai cerem o dată). | Citește liderul de pe perete: „Momentul 2, POV, conduce cu N voturi.” Apoi: „Mai aveți 10 secunde.” |
| **2:05** ÎNCHIDERE VOT | — | `./ops/admin.sh phase learning` | „Închidem votul.” |
| **2:05–2:45** ÎNVĂȚAREA (Originalitate) | perete: faza learning, apoi fraza „Ce am învățat” | Cronometrează. Dacă după 45 s nu apare batch 2 → vezi Fallback C. | „Acum sistemul citește voturile voastre și spune într-o singură frază ce a ales sala.” Citește fraza de pe ecran **cuvânt cu cuvânt**. „Și imediat face batch 2: trei clipuri noi, toate în formatul câștigător, pe toate cele trei refrene. Asta e bucla: generezi, testezi pe oameni reali, înveți, generezi mai bine. În minute, nu în zile.” |
| **2:45–3:15** BATCH 2 | același `/wall`: rezultate sus, batch 2 jos (faza batch2, votul e din nou deschis pe telefoane) | — | „Batch 2 e deja votabil, pe același cod. Asta e diferența: nimeni nu testează variante de clip pe oameni reali înainte de postare. Noi o facem în sală, cu voi.” |
| **3:15–3:45** PENTRU GLOBAL RECORDS (Aplicabilitate) | tab 4: slide „Mâine, la voi” | Comută tabul. | „Ce trebuie ca să meargă la voi: videoclipul oficial, un laptop și un QR pe un ecran. Un listening party, un concert, biroul de marketing. Ies fișiere 1080 pe 1920 gata de postat; omul decide ce postează. Fără fani falși, fără deepfake, fără postare automată.” |
| **3:45–4:00** ÎNCHIDERE | slide final | — | „REFREN Loop. Sala decide, AI-ul doar propune. Mulțumim, întrebări?” |

Ținte de cronometru pentru Andrei: **votul închis la 2:05 indiferent de voturi** (cu excepția < 3 voturi, vezi Fallback B). Slide de final pe ecran la 3:15.

## Fallback-uri (decizie în < 5 s, fără scuze lungi pe scenă)

**A. Tunelul / worker-ul pică înainte sau în timpul votului** (QR nu se încarcă pe telefoane, peretele înghețat)
1. Andrei, o dată: `./ops/up.sh` (~10 s). Mario continuă cu Problema, nu anunță nimic.
2. Dacă nu revine în 15 s: tab 5, **video de rezervă** (bucla completă filmată la repetiție). Mario: „Rețeaua sălii nu ne iubește, așa arată bucla înregistrată azi-noapte cu oameni reali” și narează peste video aceleași replici.
3. Ultima linie (fără video): `/wall?faza=voting`, `?faza=learning`, `?faza=batch2`. E doar afișaj local, fără voturi reale. **Nu pretindem că e live.**

**B. Puțini votanți** (< 3 voturi la 1:50)
Mario se adresează direct juriului: „Doamnelor și domnilor jurați, aveți nevoie de 5 secunde: codul, inimă sau X.” Prelungim votul până la 2:20 și tăiem din „Batch 2” (2:45–3:15). **Nu închidem cu 0 voturi**: learning-ul ar raporta „0 voturi”, adevărat, dar slab.

**C. Batch 2 întârzie** (> 45 s după `phase learning`; randarea + apelul Claude)
Mario trece direct la „Pentru Global Records” (tab 4), apoi revine la `/wall` la final: „Și uite batch 2.” Nu e nevoie de alt tab: în faza learning peretele arată deja clasamentul batch 1 și fraza de învățare (scrisă în DB înainte de randare); batch 2 apare jos pe același ecran când e gata.

**D. Claude API cade**
Nu facem nimic. `llm.py` are texte și learning de rezervă scrise de om; bucla merge. Dacă juriul întreabă: spunem adevărul.

**E. Videoclipurile nu pornesc pe proiector** (codec/autoplay)
Click o dată pe perete (autoplay blocat). Dacă tot nu, continuăm: votul pe telefon merge independent de proiector.

## Ce NU spunem
- Cifre de piață, vizualizări, „crește engagement-ul cu X%”: nu avem date. Dacă vrem un număr, e numărul de voturi din sală, citit live.
- „Prezice viralitatea.” Nu prezice; măsoară o sală reală. E mai onest și e exact argumentul.
