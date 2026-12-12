# Slide-uri — outline (7), țintite pe grila de jurizare

Pornește de la outline-ul lui Mario din `web/pitch/PITCH.md` (stil, culori, fonturi rămân ale lui). Diferența: **pe scenă folosim doar 3 slide-uri** (1, 6, 7); restul merg în deck-ul de predare (10:00). Motiv: în 4 minute, fiecare comutare de tab costă 3–5 s și atenția juriului, iar peretele live e mai convingător decât orice captură.

| # | Titlu | Mesajul (o frază pe slide) | Vizual | Criteriu | Pe scenă? |
|---|---|---|---|---|---|
| 1 | **REFREN Loop** | Sala decide ce clip merită postat. | QR mare spre `/vote` + captură de perete. Jos: Ventira Studio · Andrei & Mario | Prezentare | Da, primele 5 s (sau direct `/wall`) |
| 2 | **Clipurile se aleg după instinct** | Fragmentul, textul și formatul se aleg pe ghicite, iar feedback-ul vine în zile, după postare. | Linie: tai → postezi → aștepți zile → afli (ultimul în auriu) | Impact | Nu (spus verbal) |
| 3 | **Bucla** | Găsim refrenele, facem clipuri, sala votează, sistemul învață și face batch 2. | 4 pași: Refrene (analiză audio) → Clipuri verticale (FFmpeg + text Claude) → Vot live (QR) → Batch 2 (o frază de învățare) | Originalitate + Funcționalitate | Nu (arătat live pe perete) |
| 4 | **Ați ales** | Rezultatul vine din voturi reale, nu dintr-un model care ghicește. | Captură `/results` batch 1 de la repetiție, cu fraza „Ce am învățat” | Funcționalitate | Nu (live) |
| 5 | **Batch 2 în minute, nu în zile** | Formatul câștigător, rescris pe toate cele 3 refrene, gata de vot din nou. | Captură `/results` batch 2 + timpul măsurat de la închiderea votului **[DE COMPLETAT după repetiție, ex. „38 s”]** | Funcționalitate + Impact | Nu (live) |
| 6 | **Mâine, la Global Records** | Videoclipul oficial + un laptop + un QR pe un ecran = test cu fani reali înainte de fiecare lansare. | 3 coloane cu locuri: **Listening party / fan meet** · **Concert** (QR pe ecranul scenei, mii de votanți) · **Biroul de marketing** (echipa votează ce postează săptămâna asta). Jos: „Ies fișiere 1080×1920 gata de postat. Omul decide ce postează.” | Aplicabilitate + Impact | **Da, 3:15** |
| 7 | **Ce e AI și ce nu** | AI scrie doar textul de pe ecran; refrenele, montajul și decizia sunt semnal audio și oameni. | 2 coloane din `docs/AI-DECLARATION.md`. Jos: „Fără fani falși · fără deepfake · fără postare automată · totul etichetat «Text generat cu AI»”. Echipa: Mario (design, web), Andrei (pipeline, worker) | Originalitate + reguli (Art. 5.2, 9) | **Da, 3:45** (închidere) |

## Povestea de Impact (30%) — ce susținem și ce nu
- **Susținem:** o casă de discuri pariază la fiecare lansare pe ce fragment, ce text și ce format să împingă pe scurt-video. Azi feedback-ul vine după postare, în zile. REFREN Loop îl aduce înainte de postare, în minute, de la oameni reali.
- **Susținem:** costul unui test e aproape zero (materialul există deja: videoclipul oficial); un clip format manual cere un editor. **[GHICIT: nu avem cifra de timp per clip la GR; spunem „un editor”, nu ore.]**
- **Nu susținem:** procente de creștere, vizualizări, „viral”. Nu avem date și un jurat din industrie le demontează în 10 secunde.

## Povestea de Aplicabilitate (15%)
- Merge pe catalogul existent, fără producție nouă: intrarea e piesa + videoclipul oficial.
- Rulează pe un laptop (FastAPI + FFmpeg), votul pe orice telefon fără aplicație, doar QR.
- Omul rămâne la butonul de postare: sistemul nu publică nimic. Asta îl face compatibil cu orice politică de brand și cu regulile platformelor.
- Pas următor realist: pilot pe 3 lansări (Ventira Studio). **[Fără preț pe slide; prețul e discuție după eveniment.]**
- Atenție la regulament (Art. 8.4/9): materialele GR nu se folosesc după eveniment fără acord. Pilotul = cu acordul lor, pe materialele lor.

## Slide opțional 8 (doar în deck-ul de predare): „Ce urmează”
Mai multe formate (fan edit și „Piesa asta când…” există deja în cod, pornite cu `BATCH1_FORMATS`), import de metrici reale după postare ca să comparăm sala cu platforma, sesiuni la concerte. Marcat clar ca plan, nu ca funcționalitate.
