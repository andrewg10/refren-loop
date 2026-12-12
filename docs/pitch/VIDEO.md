# Video de predare (13 Dec, 10:00) — shot list

Țintă: **75–90 s**, 1920×1080, voce în română, subtitrat (juriul îl poate vedea fără sunet). Același video e și **rezerva pentru demo** dacă pică rețeaua (Fallback A în `DEMO-SCRIPT.md`), deci filmează o buclă reală, nu o simulare.
Când: la repetiția completă de la 20:00 sau la 05:00, înainte de freeze-ul de la 06:00. Cu cel puțin 3–4 oameni care votează pe telefoanele lor (nu noi, cu 10 tab-uri).
Unelte: QuickTime (ecran Mac) + telefonul altcuiva filmat cu al doilea telefon. Montaj simplu în CapCut/iMovie. Fără muzică peste: se aude piesa din clipuri.

| # | Durată | Cadru | Ce se vede | Voice-over / subtitlu |
|---|---|---|---|---|
| 1 | 0–5 s | Ecran | Titlu: „REFREN Loop — sala decide ce clip merită postat” | — |
| 2 | 5–15 s | Ecran | Videoclipul oficial „Aici” câteva secunde, apoi tăietură pe 3 refrene marcate pe forma de undă (captură sau text simplu) | „Pornim de la videoclipul oficial. O analiză audio găsește cele trei refrene.” |
| 3 | 15–28 s | Terminal + `/wall` split | `./ops/admin.sh start aici` → peretele cu 6 clipuri verticale, QR | „Pe fiecare montăm automat clipuri verticale. Claude scrie doar textul, marcat ca AI.” |
| 4 | 28–42 s | **Telefon filmat** + `/wall` | Mâna scanează QR, apasă inimă / X; pe perete voturile cresc, liderul are contur auriu | „Oamenii din sală votează: l-ar posta sau nu.” |
| 5 | 42–55 s | Terminal + `/wall` | `./ops/admin.sh phase learning` → fraza „Ce am învățat” apare | „Închidem votul. Sistemul spune într-o frază ce a ales sala.” (Citește fraza reală.) |
| 6 | 55–68 s | `/wall` → `/results` | Batch 2 apare (3 clipuri în formatul câștigător), apoi clasamentul | „Și face imediat batch 2, în formatul câștigător. În minute, nu în zile.” |
| 7 | 68–80 s | Ecran | Slide 7 „Ce e AI și ce nu” | „Fără fani falși, fără deepfake, fără postare automată. Oamenii decid, AI-ul doar propune.” |
| 8 | 80–85 s | Ecran | REFREN Loop · Ventira Studio · Andrei & Mario · link repo | — |

## Reguli de filmare
- Un singur take real pentru cadrele 3–6 (fără tăieturi în mijlocul buclei), ca să fie credibil că e live. Poți accelera 2× doar așteptarea randării batch 2, cu un „2×” vizibil pe ecran.
- Cronometru vizibil (ceasul din colț) între `phase learning` și apariția batch 2: e dovada pentru „minute, nu zile”.
- Eticheta „Text generat cu AI” trebuie să se vadă clar în cel puțin un cadru.
- Video-ul conține material GR: îl încărcăm **unlisted / acces doar pentru juriu**, nu public (Art. 9: doar pentru eveniment). **[DE CONFIRMAT unde se încarcă: Drive / YouTube unlisted.]**
- Salvează și un MP4 local pe laptopul de demo (tab 5, rezerva).
