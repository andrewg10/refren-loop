# Întrebări probabile de la juriu (3 min) — răspunsuri scurte

Regula: răspuns în 1–2 propoziții, apoi taci. Andrei ia întrebările tehnice, Mario pe cele de produs/UX. Ce nu știm spunem direct: „Nu am măsurat asta.”

**1. Unde e AI-ul, concret?**
Claude scrie doar textul scurt de pe clip și fraza de învățare după vot. Alegerea refrenelor e analiză audio (librosa: energie, onset, repetiție), tăieturile sunt detecție de cadre și beat, montajul e FFmpeg, iar decizia e votul vostru. Totul e în `docs/AI-DECLARATION.md`.

**2. Respectați regulile? Ce ați generat cu AI despre artiști?**
Nimic despre artiști: zero voce, zero imagine, zero fani generați. Folosim doar videoclipurile oficiale de pe canalele GR și ale artiștilor, doar în eveniment (Art. 9), fișierele nu sunt în repo, iar fiecare text AI e etichetat „Text generat cu AI” în clip și în UI. Codul e scris aici, între 12 și 13 decembrie (Art. 5.2).

**3. Cu ce e mai bun decât să postez 5 variante și să văd ce merge?**
Testul pe platformă costă reach-ul unei lansări și durează zile, iar variantele slabe rămân pe contul artistului. Aici testezi înainte, cu fani reali, fără să publici nimic; postezi doar câștigătorul.

**4. O sală de 50 de oameni nu e TikTok. De ce aș avea încredere în vot?**
Corect, nu e un eșantion de platformă, și nu pretindem că prezice viralitatea. E un semnal rapid de la oameni reali în loc de zero semnal; la un concert sau listening party publicul e chiar fanbase-ul țintă. Pasul următor e să comparăm votul sălii cu rezultatele reale după postare. **[Neverificat încă: nu avem date de comparație.]**

**5. Cât durează de la piesă nouă la clipuri?**
Din cache, instant. O piesă nouă, de la zero (refrene, texte, randare): în jur de 40 de secunde pe laptopul nostru, pentru 6 clipuri. Batch 2: **[DE COMPLETAT cu timpul măsurat la repetiție]**. **[Atenție: 40 s e cifra din SYNC.md, măsurată pe Mac-ul lui Andrei; dacă întreabă de altă mașină, nu știm.]**

**6. Ce se întâmplă dacă votează aceeași persoană de 100 de ori?**
Un vot pe clip pe telefon, cu ID salvat local, și limită de 10 voturi la 10 secunde; votul se închide pe server, nu doar în UI. Nu e anti-fraudă de nivel bancă, e suficient pentru o sală; pentru concerte mari ar trebui verificare suplimentară.

**7. De ce nu generați direct video cu AI?**
Pentru că fanii simt fake-ul și pentru că artistul nu și-a dat acordul pentru imaginea lui generată. Materialul oficial există deja și e cel mai bun material; problema nu e producția, e alegerea.

**8. Cum ar folosi Global Records asta luni dimineață?**
Echipa de marketing pornește piesa care iese vineri, proiectează QR-ul la un listening party sau în birou, și în 10 minute are câștigătorul și 3 clipuri în formatul lui, gata de postat. Propunem un pilot pe 3 lansări, cu acordul vostru pe materiale.

**9. Ce ați face cu încă o lună?**
Cele 4 formate pornite din start (fan edit și „Piesa asta când…” sunt deja în cod), import de metrici reale după postare ca să calibrăm votul sălii, și un mod de concert cu mii de votanți. **[Plan, nu funcționalitate; spuneți „am face”, nu „avem”.]**

**10. Cine a făcut ce? Cât e din Claude Code?**
Mario: design și web (perete, vot, rezultate). Andrei: pipeline-ul (analiză audio, randare, API, deploy). Codul e scris cu Claude Code, revizuit de noi, declarat ca atare. Arhitectura, deciziile de produs și ce am tăiat (avatare, voce, postare automată) sunt ale noastre.

## Capcane
- Nu spune „viral”, „prezicem”, „garantat”. Spune „testăm”, „măsurăm”, „sala a ales”.
- Dacă întreabă de preț: „Discutăm un pilot după eveniment”, fără cifră pe scenă.
- Dacă întreabă de drepturi după eveniment: materialele GR nu le folosim după Hackstage fără acordul vostru (regulament Art. 8.4/9).
