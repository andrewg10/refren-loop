# Prejurizare — diseară 12 Dec, 20:00–22:00

Sursa: foaia oficială HACKSTAGE.AI „Prejurizare” (poză primită de la Andrei, 12 Dec).
- **20:00–22:00:** încărcăm ce avem (link online, video, prezentare) în linkul din QR-ul de la check-in (același link vine și pe e-mail) + categoria aleasă + ideea în două fraze.
- Jurații și mentorii vin la masă (sau ne cheamă în alt loc din sală): **3 min demo + 2 min întrebări.**
- Nu e eliminatorie, dar contează parțial la selecția pentru finală. **Dacă schimbăm ideea complet = descalificare.** O îmbunătățim, nu o schimbăm.
- **Mâine 10:00:** stop code + predarea finală, în același link.
- Grila: Impact 30 (judecat **în categoria aleasă**) · Funcționalitate 25 · Originalitate 20 · Aplicabilitate 15 · Prezentare 10.

Scriptul de 4 min din `DEMO-SCRIPT.md` și Q&A-ul de 3 min din `QA.md` rămân pentru finală. Aici e varianta tăiată pentru diseară.

## 1. Categoria și ideea

**Categoria: fani și implicare** (pe foaie: „mai mulți fani și mai multă implicare”). Alegeți din formular numele care înseamnă asta.

De ce: Impactul (30%) se judecă în categoria aleasă. Ce arătăm live e publicul care votează, deci acolo avem dovada pe masă. La „conținut produs mai ușor” concurăm cu orice generator de clipuri și exact votul, partea noastră nouă, ar fi în afara categoriei. Rezervă, doar dacă „fani” nu există în formular: conținut produs mai ușor.
**[Nu am lista oficială de categorii, doar exemplele de pe foaie. Verificați numele în formular.]**

**Ideea, în două fraze (copy-paste în formular):**

> REFREN Loop ia videoclipul oficial al unei piese, găsește refrenele și face automat clipuri verticale, iar publicul din sală votează live de pe telefon, printr-un cod QR, care clip merită postat. Din voturi, sistemul învață într-o frază și face imediat un al doilea set de clipuri în formatul câștigător, așa că feedbackul vine de la fani reali în câteva minute, înainte de postare, nu după zile.

Tagline, dacă e câmp separat: **Sala decide ce clip merită postat.**

## 2. Demo la masă — 3:00 fix

Mario vorbește, Andrei rulează comenzile și ține cronometrul. Piesa: `aici`. Laptopul întors spre jurați, `/wall` fullscreen, sunet pornit la volum mic. Nu comutăm niciun tab: 3 minute, un singur ecran.

Când vedem jurații că se apropie (resetează voturile, votul e deschis):

```bash
./ops/admin.sh start aici
```

| Timp | Andrei | Mario spune |
|---|---|---|
| **0:00–0:15** | arată QR-ul de pe ecran | „Scanați codul de pe ecran. Pentru trei minute, voi sunteți echipa de social media a casei de discuri.” |
| **0:15–0:40** Impact | — | „O piesă nouă se joacă în primele zile pe TikTok și Reels. Ce fragment, ce text și ce format postezi se alege azi după instinct, și afli abia după zile dacă a mers. Noi mutăm testul înainte de postare, cu fani reali.” |
| **0:40–1:15** Funcționalitate | arată cu degetul un clip | „Ce vedeți e făcut din videoclipul oficial «Aici». Analiza audio găsește cele trei refrene, sistemul taie clipuri verticale în două formate, iar Claude scrie doar textul de pe ecran, marcat ca generat cu AI. Votați: inimă dacă l-ați posta, X dacă nu.” |
| **1:15–1:30** | se uită la voturi | Citește liderul de pe ecran: „Conduce clipul ăsta, cu N voturi. Închidem votul.” |
| **1:30** | rulează comanda de mai jos | — |
| **1:30–2:15** Originalitate | cronometrează până apare setul 2 | „Sistemul citește voturile voastre și spune într-o frază ce a ales sala.” Citește fraza de pe ecran cuvânt cu cuvânt. „Și face imediat al doilea set: trei clipuri noi, toate în formatul câștigător. Asta e partea nouă: generezi, testezi pe oameni reali, înveți, generezi mai bine, în minute.” |
| **2:15–2:45** Aplicabilitate | — | „Setul doi e deja votabil, pe același cod. Ce trebuie ca să meargă la o casă de discuri: videoclipul oficial, un laptop și un QR pe un ecran, la un listening party, la un concert sau în biroul de marketing. Ies fișiere gata de postat, iar omul decide ce postează.” |
| **2:45–3:00** | — | „Fără fani falși, fără deepfake, fără postare automată. REFREN Loop: sala decide ce clip merită postat. Întrebări?” |

Comanda de la 1:30:

```bash
./ops/admin.sh phase learning
```

**După ce pleacă jurații, înainte de următorul grup: rulați din nou `start aici`.** Altfel următorii găsesc votul vechi.

Dacă ceva nu merge (decizie în 5 secunde):
- **Nu scanează nimeni:** Mario le întinde un telefon de-al nostru deja deschis pe `/vote`. Votează juratul, nu noi. Noi nu votăm niciodată.
- **Sub 2 voturi la 1:30:** mai cerem o dată, închidem la 1:45 și tăiem din Aplicabilitate. Nu închidem cu 0 voturi.
- **Setul 2 nu apare în 40 s:** Mario trece la Aplicabilitate și revine la ecran când apare. Clasamentul și fraza sunt deja pe ecran. **[Timpul până la setul 2 e încă nemăsurat. Cronometrați-l la repetiție și treceți-l aici.]**
- **Pică tunelul:** `./ops/up.sh` o dată; dacă nu revine în 15 s, pornim video-ul local și Mario narează peste el. Spunem că e înregistrare, nu pretindem că e live.

## 3. Întrebări — 2:00

O propoziție, maxim două, apoi tăcere. Andrei ia tehnicul, Mario produsul.

1. **Unde e AI-ul?** „Claude scrie doar textul de pe clip și fraza de după vot. Refrenele le găsește analiza audio, montajul e FFmpeg, decizia e votul vostru.”
2. **O sală nu e TikTok.** „Corect, nu prezicem viralitatea. E un semnal rapid de la oameni reali în loc de niciun semnal; pasul următor e să comparăm votul sălii cu cifrele de după postare, ceea ce încă nu am făcut.”
3. **De ce nu postez 5 variante să văd ce merge?** „Testul pe platformă durează zile și variantele slabe rămân pe contul artistului. Aici testezi înainte, fără să publici nimic.”
4. **Reguli, drepturi, artiști?** „Zero voce, față sau fani generați. Doar videoclipuri oficiale, folosite doar la eveniment, care nu sunt în repo; tot textul AI e etichetat.”
5. **Cum l-ar folosi o casă de discuri luni?** „Pornește piesa care iese vineri, pune QR-ul pe un ecran la un listening party sau în birou și pleacă cu clipul câștigător plus trei clipuri în formatul lui.”
6. **Vot multiplu?** „Un vot pe clip pe telefon și limită de viteză pe server. Ajunge pentru o sală; pentru un concert mare ar trebui mai mult.”
7. **Ce mai faceți până mâine?** „Aceeași idee, șlefuită: măsurăm timpul setului doi, filmăm video-ul, curățăm interfața.” (Nu promitem funcții noi și nu spunem nimic care sună a idee schimbată.)

Nu spunem: „viral”, „prezicem”, procente, preț. Ce nu știm: „Nu am măsurat asta.”

## 4. Ce încărcăm până la 22:00

Ordinea e și ordinea priorității. Linkul de încărcare e cel din QR-ul de la check-in / din e-mail.

| # | Ce | Stare (12 Dec, 17:00) | Ce lipsește |
|---|---|---|---|
| 1 | **Categoria + cele două fraze** | Gata, secțiunea 1 | Doar de lipit în formular. |
| 2 | **Link live:** `https://refrenloop.ventirastudio.ro/wall` (votul: `/vote`) | Merge: `/api/health` răspunde 200, faza `voting`, piesa `aici` | Linkul trăiește pe laptopul lui Andrei, prin tunel. Laptopul rămâne la priză, fără sleep, cu `./ops/up.sh` pornit și lăsat în faza de vot, altfel juratul care dă click găsește pagină moartă. |
| 3 | **Video scurt, 60–90 s** | **Lipsește, nefilmat** | O singură filmare de ecran (QuickTime) cu bucla reală: perete + QR, voturi care cresc, închiderea votului, fraza, setul 2. Minim 3 oameni reali care votează (masa vecină). Fără montaj în seara asta; varianta lucrată din `VIDEO.md` e pentru mâine. Conține material Global Records: îl urcăm cu acces doar pe link (Drive sau YouTube unlisted), nu public. E și rezerva de demo, deci o copie MP4 rămâne pe laptop. |
| 4 | **Prezentare** | **Lipsește ca fișier**; există doar outline-ul din `SLIDES.md` | Minim pentru diseară: 3 slide-uri exportate PDF (1 titlu + QR, 6 „Mâine, la Global Records”, 7 „Ce e AI și ce nu”). Dacă nu e timp, urcăm fără ea: foaia cere „ce ați construit până acum”, iar demo-ul nu folosește slide-uri. |
| 5 | **Link repo:** `https://github.com/andrewg10/refren-loop` | **Repo-ul e privat**, jurații nu-l pot deschide | Decizia lui Andrei: îl facem public (înainte: verificat că nu e niciun secret în istoric) sau dăm acces organizatorilor. Foaia nu cere repo diseară, deci poate rămâne pentru predarea de mâine. |

Program propus: 19:00 repetiție cronometrată + filmarea video-ului, 19:45 încărcat tot, 20:00 la masă cu `/wall` deschis.
