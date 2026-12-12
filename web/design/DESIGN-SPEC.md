> **12 Dec seara: paleta, fonturile și layoutul din acest spec sunt înlocuite de redesign (vezi `docs/SYNC.md`, „Răspunsuri web”).** Negru/alb/un accent coral, Inter Tight pentru titluri, fără serif, auriu sau glow violet. Regulile de mărime (min 28px pe proiector), stările și textele rămân valabile.

# REFREN Loop — spec de design (web)

Autor: Mario (Ventira Studio) · 12 dec 2026 · pentru: Andrei (implementare) · status: **deciziile din §9 luate și aplicate (12 dec); de aprobat de Andrei**

Spec-ul descrie ecranele așa cum sunt construite acum în `web/` pe `main` (PR #2–#4 și #6). Marcajul **(PR #6)** arată ce a venit în PR #6 (meniu demo, ecran de încărcare, 409/429 pe telefon, fade la schimbarea fazei); e tot pe `main`.

Cum am verificat cifrele: `NEXT_PUBLIC_MOCK=1 next dev` + Playwright, măsurat în browser la 1920×1080, 1366×768, 1280×720, 390×844 și 360×640. Ce nu am putut măsura e marcat **(estimat)**. Contractul de date rămâne `contract/CONTRACT.md`; spec-ul nu adaugă chei.

---

## 1. Reguli de bază (nu se negociază fără Mario)

1. **Paletă: negru + crem.** Fundal `--bg #080808`, text `--ink #f0e6d3`, secundar `--dim #a39b8c` (Andrei 12 dec, contrast mai bun pe proiector).
2. **Auriu = acțiune.** `--gold #c9a96e` doar pe: butonul principal, clipul care conduce, bara activă, arcul cercului, cifra „ta”. Nimic decorativ auriu.
3. **Violet `--glow #9250e8` = doar lumină.** Umbre, contururi, gradient radial discret. **Niciodată** fundal plin, buton sau text.
4. **Culorile de hook** (A `#6fa8dc`, B `#c9a96e`, C `#b48be0`) apar **doar ca punct mic cu literă** (`HookDot`). Nu colorează carduri, bare sau text.
5. **Un singur accent pe ecran.** Pe fiecare ecran e un singur lucru auriu „mare” (butonul ♥, clipul lider, bara câștigătoare).
6. **Fonturi:** Libre Caslon Text (titluri, cifre mari, textele AI), Inter (text), IBM Plex Mono (etichete, uppercase, tracking larg).
7. **Carduri negre**, colț 24px, contur fin (violet 35% în linie) + glow violet discret. Fără blocuri de culoare plină ca fundal de card. Fără ilustrații, fără avatare, fără emoji decorative.
8. **UI în română**, cu diacritice corecte (ș, ț cu virgulă). Brand: **Ventira Studio**.
9. **Ținte de atingere ≥ 48px** pe telefon. **Text pe proiector ≥ 28px** (excepții la §8).
10. **Mișcare scurtă** (≤ 600ms, excepție pulsația „se randează”), totul oprit la `prefers-reduced-motion`.

---

## 2. Tokeni (sursa: `web/app/globals.css`, `web/app/layout.tsx`)

### Culori

| Token | Valoare | Clasă Tailwind | Unde | Contrast pe `#080808` |
|---|---|---|---|---|
| `--bg` | `#080808` | `bg-bg` | fundal pagină, text pe auriu/puncte | — |
| `--card` | `#111010` | `bg-card` | fundal card | — |
| `--line` | `#24211c` | `border-line` | contururi, border dashed la gol | 1,2:1 (decor) |
| `--ink` | `#f0e6d3` | `text-ink` | text principal, fundal QR | 16,2:1 |
| `--dim` | `#a39b8c` | `text-dim` | text secundar, etichete | 5,5:1 (5,2:1 pe card) |
| `--gold` | `#c9a96e` | `bg-gold`, `text-gold` | acțiune, lider, bara activă | 8,9:1 |
| `--gold-hi` | `#e3c27f` | `bg-gold-hi` | hover/apăsare pe butonul ♥ | — |
| `--glow` | `#9250e8` | `color-glow` | doar în `color-mix` pentru umbre/contur | 4,3:1 (nu se folosește ca text) |
| `--hook-a` | `#6fa8dc` | `bg-hook-a` | punct hook A | literă `#080808` pe el: 7,9:1 |
| `--hook-b` | `#c9a96e` | `bg-hook-b` | punct hook B (= auriu, excepție, §9.1) | 8,9:1 |
| `--hook-c` | `#b48be0` | `bg-hook-c` | punct hook C | 7,4:1 |
| (hardcodat) | `#3a352d` | `.bar-off`, pista `ProgressRing` | pista barelor / cercului | ~1,7:1 (§9.3) |

### Tipografie

| Rol | Font | Variabilă | Greutăți |
|---|---|---|---|
| Titluri, cifre, texte AI | Libre Caslon Text | `--font-display` → `font-display` | 400, 700 |
| Text | Inter | `--font-sans` (implicit pe `body`) | variabil |
| Etichete (uppercase, `tracking-widest`/`wider`) | IBM Plex Mono | `--font-mono` → `font-mono` | 400, 500 |

Toate cu subset `latin-ext` (diacritice). `<html lang="ro">`, `themeColor #080808`.

### Forme, umbre, clase utilitare

| Clasă | Ce face |
|---|---|
| `--radius-card: 24px` | colțul cardurilor (`rounded-3xl` = același 24px pe telefon) |
| `.card-glow` | card negru + contur `glow 35% / line` + `box-shadow 0 0 40px -12px glow 55%` |
| `.card-lead` | clipul lider: contur auriu 70% + inel 1px + glow auriu `0 0 60px -10px` |
| `.btn-gold` | buton principal: auriu plin, text `--bg`, radius 16px, `min-height 48px`, 600, glow auriu |
| `.bar-on` / `.bar-off` | bară activă aurie cu glow / pistă `#26231f` |
| `.fade-bottom` | mască: ultimul ~18% din text se stinge (text lung în card fix) |
| `noBreak()` (`web/lib/text.tsx`) | cuvintele cu cratimă („ți-a”, „hook-ul”) nu se rup pe rânduri |

### Mișcare (toate oprite de `prefers-reduced-motion: reduce`, regula globală din `globals.css`)

| Nume | Durată / easing | Unde |
|---|---|---|
| ieșire card swipe | 260ms `cubic-bezier(.2,.8,.2,1)` | `/vote` |
| `.ring-arc` | 600ms, același easing | arcul cercului la schimbarea procentului |
| `.bump` | 320ms, scale 1.18 → 1 | cifrele de voturi la fiecare vot nou |
| `.bar-grow` | 500ms, height/width | barele |
| `.breathe` | 1,8s ease-in-out, infinit, opacitate .45 ↔ .9 | „Se randează…”, „în pregătire”, încărcare |
| `.phase-in` **(PR #6)** | 360ms, fade + urcare 12px | perete, la fiecare schimbare de fază |
| vibrație | `navigator.vibrate(12)` | la vot pe telefon |

---

## 3. `/` — meniu demo **(PR #6)**

Pagina „Test tokeni” (cerc, bare, puncte, buton) e acum la `/tokeni`.

- **Scop:** de aici prezentatorul deschide fiecare ecran pe dispozitivul potrivit. Nu îl vede publicul.
- **Layout:** coloană centrată `max-w-3xl` (768px), `p-6`, centrată vertical, `gap-10`. 3 carduri `card-glow` pe un rând de la `sm` (640px), unul sub altul sub 640px. Card `min-h-48` (192px), `p-6`.
- **Accent:** doar cardul „Perete” are `.card-lead` și link auriu (e ecranul principal).
- **Stări:** hover = urcare 2px; focus = contur auriu 2px, offset 4px.

| Element | Text |
|---|---|
| Etichetă | `Ventira Studio · Hackstage` |
| Titlu | `REFREN Loop` (Caslon 48px, bold) |
| Sub | `O melodie intră. Clipurile ies. Publicul votează.` |
| Card 1 | **Perete** · „Pe proiector, pe tot ecranul (F11). Se schimbă singur după fază.” · `/wall →` |
| Card 2 | **Telefon** · „Ecranul de vot. Publicul intră din codul QR de pe perete.” · `/vote →` |
| Card 3 | **Rezultate** · „Cercul, barele pe hook-uri, ce am învățat și batch 2.” · `/results →` |
| Notă | „Repetiție fără worker: adaugă ?faza=voting, learning sau batch2 la link.” |

---

## 4. `/vote` — telefonul publicului

**Scop:** fiecare om votează clipurile batch-ului activ, unul câte unul, calm: „Aș posta” = vot, „Nu aș posta” = următorul (nu trimite nimic). **(rescris de Andrei 12 dec 15:00, fără swipe/♥/✕)**

### Layout (verificat 390×844 și 360×740)

- Coloană `max-w-md` (448px), `h-dvh`, fără scroll, `px-4`, sus/jos `max(safe-area, 16px)`.
- **Header:** etichetă mono 11px aurie `REFREN Loop · <Titlu piesă>` + întrebarea **„Ai posta acest clip pe contul tău?”** Inter 18px semibold. Sub: **„Clipul N din M”** 14px (N în `ink`) + bară cu un segment pe clip (6px): votat = `ink/85`, curent = `ink/40`, rest = `line` (fără auriu: auriul e doar butonul). `aria-live="polite"`.
- **Zona cardului:** ocupă tot restul; cardul păstrează **9:16** prin container query (`min(100cqw, 100cqh·9/16)`). Un singur card, fără stivă.
- **Butoane:** două butoane cu text, `h-14` (56px), `rounded-xl`, `gap-3`, pe toată lățimea: **„Nu aș posta”** (contur `line`, fundal card) și **„Aș posta”** (auriu plin, text `--bg`, `--gold-hi` la hover/apăsare). „Aș posta” e singurul accent.
- **Confirmare** (1,4s, peste card sus): „Vot înregistrat: aș posta ✓” / „Ai trecut peste acest clip”, 14px, fundal `bg/90`, inel auriu 60%.
- **Jos:** hint 12px `dim` „Un singur vot pe clip. Poți trece mai departe oricând.” (erorile 429/rețea în locul lui, aurii) + **„← Înapoi la clipul anterior”** (doar la clipurile la care ai zis „nu”; un vot trimis nu se retrage).

### Cardul de clip (`ClipCard`)

- `rounded-3xl` (24px), contur `line` + inel violet 30% + umbră violet jos. Fundal: video (`object-cover`, mut, în buclă, `playsInline`) sau, fără video, **poster tipografic**: două gradiente radiale (violet 22% sus, auriu 10% jos) + `moment_ro` în Caslon `clamp(1.6rem, 7vw, 2.25rem)` (măsurat 27–30px).
- Gradient negru sus (80%) și jos (90%) ca textul să se citească peste orice video.
- **Header card:** `HookDot` 28px + format mono 12px (`POV`, `Versuri`, `Fan edit`, `Piesa când…`, `Festival`) + interval hook `0:42–0:58` + buton sunet **48×48** cu icon SVG liniar crem (doar când e video).
- **Footer card:** `Text generat cu AI` (mono 11px) + `reason_ro` (14px dim) + `Titlu · Artist` (mono 11px).
- **Text kinetic (`KineticCaption`, Andrei 12 dec):** cu `captions: false` și format ≠ `festival`, `moment_ro` apare cuvânt cu cuvânt pe `beats_s`, peste video, în banda **55–70%** din card (deasupra footer-ului, nu peste „Text generat cu AI”). Inter extrabold `clamp(26px, 8vw, 34px)`, **crem** `--ink`, contur negru + umbră; cuvântul cheie (cel mai lung) în alb pur, **fără auriu**. Excepție scrisă de la „texte AI în Caslon”: peste video contează lizibilitatea, ca un caption de Reel.

### Interacțiune

- Tap pe buton; anti dublu-tap 350ms; vibrație scurtă. Optimist: trece imediat la clipul următor, iar dacă votul nu ajunge (409/429/rețea) decizia se scoate.
- Tastatură: → = Aș posta, ← = Nu aș posta. Deciziile se țin în `localStorage` (`refren_decisions`), `voter_id` în `refren_voter_id`. `run_id` din `/api/state` (nou la fiecare start) resetează deciziile locale pe telefon (cheia `refren_run_id`; fără schimbare vizuală).

### Stări

| Stare | Când | Ce se vede (text exact) |
|---|---|---|
| Încărcare **(PR #6)** | până la primul `/api/state` | ecran negru, `REFREN Loop` mono care pulsează; `aria-busy`, sr-only „Se încarcă” |
| Votul nu e deschis | `idle` / `rendering` | card gol dashed: **„Votul se deschide curând”** · „Clipurile se generează acum. Ține pagina deschisă.” Butoane 30% opacitate, dezactivate |
| Votul s-a închis **(PR #6)** | `learning` sau după 409 | **„Votul s-a închis”** · „Uită-te pe ecranul mare: AI-ul învață din voturi și pregătește batch 2. Ține pagina deschisă.” Butoane dezactivate |
| Încă nu e niciun clip gata | `voting`, 0 ready | **„Primele clipuri sunt pe drum”** · „Încă N clipuri se randează. Apar aici automat.” (singular: „clip se randează”) |
| Gata | toate votate | **„Gata, ai votat tot!”** · „Încă N clipuri se randează. Apar aici automat.” sau „Uită-te pe ecranul mare: vezi cum câștigă clipurile tale.” |
| 409 închis **(PR #6)** | vot respins | cardul revine în coadă, ecranul trece pe „Votul s-a închis” până se schimbă faza |
| 429 prea repede **(PR #6)** | >10 voturi / 10s | cardul revine; hint-ul devine auriu 2,5s: **„Prea repede. Mai încearcă peste câteva secunde.”** (`role="status"`) |
| Rețea picată | vot neajuns | cardul revine; hint auriu 2,5s: **„Votul nu a ajuns. Încearcă din nou.”** |
| 404 | clip necunoscut | cardul nu revine, fără mesaj |
| Batch 2 | `batch2` | **(PR #6)** doar clipurile `batch: 2`; contorul repornește `1 / 3` |
| 12 clipuri | `BATCH1_FORMATS` pornit | același flux, contor `1 / 12`; verificat în PR #6 (`sync-fixes/6-telefon-12-clipuri.png`) |
| Clip `failed` | — | nu intră în coadă (doar `ready`) |

### A11y

- Butoane cu `aria-label`: „Îmi place, votez clipul” / „Nu, următorul clip”; focus vizibil auriu 2px, offset 4px.
- Card: `aria-label="Clip POV: <moment>"`. Ștampilele sunt `aria-hidden`.
- Swipe-ul are mereu alternativă: butoane + săgeți.

---

## 5. `/wall` — peretele (proiector)

**Scop:** un singur URL pe proiector, pe tot ecranul. Se schimbă **singur** după `phase` (polling 1s). `?faza=X` forțează faza local, pentru repetiție.

### Cadru comun (măsurat)

| | 1920×1080 | 1366×768 | 1280×720 |
|---|---|---|---|
| Padding (3vw / 4vh) | 58 / 43px | 41 / 31px | 38 / 29px |
| Header | mono 28px `REFREN Loop` (dim) stânga · `Titlu` Caslon ink + `· Artist` 28px dreapta | idem | idem |
| Scroll / overflow | nu | nu | nu |

Fără scroll în nicio fază (`h-dvh overflow-hidden`). Testat anterior și pe proiectorul real 1863×817 (PR #4).

### 5.1 `idle` — înainte de start

- Rând centrat, `gap 5vw`: mesaj (stânga) + QR (dreapta).
- Titlu Caslon bold `clamp(48px, 4.6vw, 88px)`: **„O melodie intră. Clipurile ies. Voi alegeți.”** Sub, 28–36px dim: **„Deschide pagina de vot de acum.”**
- QR: `min(40vh, 24vw)`.
- Jos-dreapta: `Ventira Studio` mono 28px dim (doar în `idle`).

| | 1920×1080 | 1366×768 | 1280×720 |
|---|---|---|---|
| Titlu | 88px | 63px | 59px |
| Sub | 35px | 28px | 28px |
| QR | 432px | 307px | 288px |

**QR (`VoteQr`)**: module negre pe crem (singura suprafață cremă de pe perete, funcțională: camerele citesc mai sigur contrastul clasic), padding 6%, radius 24px, glow violet. Sub el: **„Scanează și votează”** 28px semibold + URL-ul mono 28px dim (fără `https://`). Dacă `vote_url` e placeholder (`*.invalid`), QR-ul duce la `<origin>/vote`.

### 5.2 `rendering` — se generează clipurile

- Rând centrat: cerc de progres · mesaj · QR mic.
- Cerc (`ProgressRing`, pistă `#26231f`, arc auriu cu glow, stroke 7/100): în centru **`2/6`** Caslon 88px (cifra totală în dim) + **„clipuri gata”** mono 28px.
- Mesaj: **„Generăm clipurile acum”** · „Votul se deschide când apar primele.”
- QR cu eticheta **„Intră de acum”**.

| | 1920×1080 | 1366×768 | 1280×720 |
|---|---|---|---|
| Cerc | 385px | 273px | 256px |
| QR | 367px | 261px | 245px |
| Titlu | 88px | 63px | 59px |

### 5.3 `voting` — votul live

- Sub header (mt 3vh): titlu **„Votați de pe telefon”** (același și pentru batch 1, batch 2 se votează din ecranul de rezultate) Caslon bold `clamp(48px, 4vw, 80px)` stânga; dreapta numărul total de voturi (aceeași mărime, `bump` la fiecare vot) + `voturi` mono 28px.
- Rând de carduri: **maximum 3 clipuri** 9:16 (`WallClip`), ordonate: gata întâi, după voturi; apoi în lucru. Gap 2vw. Coloana QR în dreapta (`min(36vh, 19vw)`), cu **„încă N în lucru”**, **„+N pe telefoane”** (când sunt mai multe decât 3) sau **„N clipuri”** dedesubt (mono 28px).
- **Clipul lider** = `.card-lead` (contur + glow auriu) + bara lui aurie. Restul: bară `dim/60`. Singurul accent.

**`WallClip`:** video mut în buclă (sau poster tipografic, `moment_ro` Caslon `clamp(28px, 2.2vw, 44px)`). Header: `HookDot` 40px + format mono 28px. Footer: `Text generat cu AI` (mono 20px, excepție de la 28px), număr voturi Caslon bold `clamp(44px, 3.6vw, 72px)` + `%` mono 28px, bară 12px.
Stări card: `ready` → video/poster + voturi; `rendering` → **„Se randează…”** (breathe); `queued` → **„În coadă”**; `failed` → **„Nu a ieșit”**. Pe cele care nu sunt gata nu apar voturi.

| | 1920×1080 | 1366×768 | 1280×720 |
|---|---|---|---|
| Titlu / total | 77px | 55px | 51px |
| Card clip | 450×799 | 312×554 | 290×515 |
| QR | 365px | 260px | 243px |
| Voturi pe card | 69px | 49px | 46px |
| `moment_ro` poster | 42px | 30px | 28px |

URL-ul de sub QR dispare sub 1500px lățime (nu încape). **Gol:** 0 clipuri → „Primele clipuri sunt pe drum” în locul cardurilor.

**12 clipuri:** peretele arată 3 (top 3 după voturi), coloana spune **„+9 pe telefoane”**. Verificat în PR #6 (`sync-fixes/2-…-1863.png`, `3-…-1920.png`).

### 5.4 `learning` și 5.5 `batch2` → ecranul de rezultate

În aceste faze peretele afișează exact `/results` (§6). `batch2` = același ecran, cu rândul de jos „live”.

### 5.6 Încărcare **(PR #6)**

Până la primul `/api/state`: ecran negru, `REFREN Loop` mono care pulsează. Nu apare niciodată „Piesa demo” din mock.

### 5.7 „Votul s-a închis” (între `voting` și `learning`)

1,5s: header + mesaj centrat **„Votul s-a închis”** · „AI-ul învață din voturile voastre.” (aceleași mărimi ca la `idle`), apoi rezultatele. Intră cu `phase-in`.

### 5.8 Fără conexiune

După 5s fără răspuns de la `/api/state`: **„· reconectare…”** în header, mono 28px dim, pulsează. Restul ecranului rămâne pe ultima stare.

---

## 6. `/results` — rezultate (proiector)

**Scop:** sala vede ce a ales, de ce, și ce face AI-ul mai departe. Același ecran apare pe perete în `learning`/`batch2`.

### Layout (de sus în jos)

1. **Header:** `REFREN Loop · Rezultate batch 1` (mono 28px) · `Titlu · Artist`.
2. **Titlu câștigător:** `HookDot` 52px + **„Ați ales: „<moment_ro>””** Caslon bold `clamp(40px, min(3.8vw, 6.5vh), 76px)`, max 2 rânduri. Sub: `Text generat cu AI, ales de sală` mono 28px.
3. **Bloc mare**, grilă `0.85fr / 1fr / 1.5fr`, gap 2vw, 3 carduri `card-glow`, padding `clamp(20px, 1.7vw, 32px)`, tot conținutul rămâne în card:
   - **Câștigător:** cercul cât încape (container query), în centru `%` Caslon `clamp(36px, 24cqmin, 96px)`; jos **„X din Y voturi”** 28px. Cercul = procentul **unui clip**.
   - **Total pe hook-uri:** 3 bare verticale (A/B/C), procent Caslon deasupra (`clamp(32px, 2.4vw, 48px)`), `HookDot` 40px dedesubt. Bara hook-ului cu cele mai multe voturi = `.bar-on`; restul `.bar-off`. Aici se adună toate formatele unui hook, de aceea procentul diferă de cerc.
   - **Ce am învățat · text AI:** `learning.text_ro` Caslon `clamp(28px, min(2.4vw, 4.2vh), 52px)`, se taie cu `fade-bottom`. Jos: **„Hook A: <reason_ro>”** 28px dim, un rând.
4. **Rândul batch 2** (jos): etichetă **„Batch 2 · texte AI”** + (de la 1500px) **„Votați din nou pe telefon”** / **„Clipurile noi sunt pe drum”** / **„Se face din ce am învățat”**. Apoi până la 4 carduri orizontale: `HookDot` 36px (de la 1500px), `moment_ro` 28px max 2 rânduri, `%` Caslon 36px; liderul are `.card-lead`. Fără clipuri: 3 casete dashed **„în pregătire”** (breathe), înălțime `clamp(64px, 9vh, 96px)`.

### Măsurători

| | 1920×1080 | 1366×768 | 1280×720 |
|---|---|---|---|
| Padding (3vw / 3,5vh) | 58 / 38px | 41 / 27px | 38 / 25px |
| Titlu câștigător | 70px | 50px | 47px |
| Carduri bloc mare | 438 · 516 · 774 × 667 | 312 · 367 · 551 × 450 | 292 · 344 · 516 × 417 |
| Cerc | 372px | 264px | 247px |
| Text „Ce am învățat” | 45px | 32px | 30px |
| Overflow | nu | nu | nu |

### Stări

| Stare | Text |
|---|---|
| Fără voturi | titlu **„Încă numărăm voturile”**, fără punct de hook, cerc 0% |
| Fără learning încă | **„Analizăm voturile…”** |
| Batch 2 în randare | carduri cu **„Se randează…”** / **„În coadă”** (breathe, dim) |
| Încărcare **(PR #6)** | ca la perete |

---

## 7. Copy: reguli de ton

- Scurt, la persoana a II-a plural pe perete („Votați”, „Ați ales”), a II-a singular pe telefon („Ține pagina deschisă”, „ai votat tot”).
- Orice text produs de AI are eticheta lângă el: `Text generat cu AI` / `text AI` / `texte AI` (cerință de declarare AI, vezi `docs/AI-DECLARATION.md`).
- Ghilimele românești „…”, puncte de suspensie `…` (un caracter), liniuță de interval `–`.
- Formate: `POV`, `Versuri`, `Fan edit`, `Piesa când…` (în `web/lib/contract.ts`, `FORMAT_RO`).

---

## 8. Accesibilitate (stare + abateri cunoscute)

- ✓ Contrast text: ink 16,2:1, dim 5,5:1, auriu 8,9:1 (WCAG AA trecut). Litera neagră pe punctele de hook ≥ 7,4:1.
- ✓ Ținte: butoane vot 56px înălțime (≈173px lățime pe 390), sunet 48px, carduri meniu 192px înălțime.
- ✓ `prefers-reduced-motion` oprește toate animațiile/tranzițiile (swipe-ul rămâne, fără animație).
- ✓ Focus vizibil auriu pe telefon și în meniu; săgeți pentru vot.
- ✓ Pe proiector tot textul are ≥ 28px; excepții: literele din punctele de hook și eticheta AI de pe cardurile de clip (20px), §9.
- ✓ Pista barelor `#3a352d` se vede pe proiector (§9.3).
- ⚠ Etichetele mono de 11px de pe telefon sunt mici pentru lumina din sală (estimat; de testat pe un telefon real).

---

## 9. Decizii de design (luate 12 dec, Mario a delegat; aplicate în cod)

1. **Hook B rămâne `#c9a96e`** (cerința inițială a lui Mario). Excepție scrisă: punctul B e mic și are literă, deci nu se confundă cu un buton. Nu se schimbă fără Mario.
2. **Eticheta AI:** sub titlul de rezultate `Text generat cu AI, ales de sală` 28px. Pe cardurile de clip rămâne `Text generat cu AI` mono 20px (Mario, 12 dec: 28px e prea mare; clipurile le retușează Andrei).
3. **Pista barelor și a cercului: `#3a352d`** (era `#26231f`, invizibilă pe proiector).
4. **Telefon, rețea picată:** cardul revine și hint-ul auriu 2,5s spune **„Votul nu a ajuns. Încearcă din nou.”** La 404 (clipul nu mai există) cardul nu revine și nu apare nimic.
5. **12 clipuri pe perete:** rămân 3 carduri mari; sub QR apare **„+9 pe telefoane”** (după ce s-a terminat randarea).
6. **Perete fără conexiune:** după 5s fără `/api/state` apare în header, lângă `REFREN Loop`, **„· reconectare…”** (pulsează, `role="status"`); dispare la primul răspuns. Peretele păstrează ultima stare.
7. **Butonul de sunet:** icon SVG liniar crem 20px (difuzor + unde / ✕) în cercul de 48px, fără emoji.
8. **Titlul mort „Batch 2: votați din nou” scos** din faza `voting` (în `batch2` peretele arată rezultatele).
9. **Ventira Studio:** etichetă mono 28px dim, jos-dreapta, doar în `idle`.
10. **`--gold-hi`** = hover/apăsare pe butonul ♥.
11. **Momentul „Votul s-a închis”:** la trecerea `voting → learning` peretele arată 1,5s **„Votul s-a închis”** · „AI-ul învață din voturile voastre.”, apoi rezultatele. Nu apare la `?faza=` (faza forțată nu se schimbă).

Excepții rămase sub 28px pe proiector: **literele din punctele de hook** (20–26px; litera e un semn, nu text de citit) și **eticheta AI de pe cardurile de clip** (20px, decizia lui Mario).

Verificat cu Playwright (state rutat, fără worker) la 1920×1080, 1366×768, 1280×720, 1863×817 și 390×844: fără overflow, „+9 pe telefoane” cu 12 clipuri, „Votul s-a închis” apare și dispare după 1,5s, „reconectare…” apare după 5s și dispare la revenire, mesajul de rețea pe telefon.

10. **Zoom desktop (Andrei, 12 dec):** `html { zoom: .88 }` pe ≥1024px rămâne pe meniu și pe /vote deschis pe laptop, dar **nu pe /wall și /results** (`data-projector` în `page.tsx`): acolo zoom-ul scădea textul de 28px la 24,6px.
11. **Text kinetic pe perete:** `KineticCaption` în banda 51–70% a cardului, `clamp(28px, 2.4vw, 48px)` cu minim **28px** (`minPx`), crem, cuvânt cheie alb (auriul rămâne doar pe clipul lider). Pe telefon, vezi §4.

## 10. Fișiere (pentru implementare)

| Ecran | Fișiere |
|---|---|
| Tokeni | `web/app/globals.css`, `web/app/layout.tsx` |
| `/` | `web/app/page.tsx` (meniu); tokeni la `web/app/tokeni/page.tsx` |
| `/vote` | `web/app/vote/{VoteScreen,ClipCard}.tsx`, `web/lib/useRefrenState.ts` |
| `/wall` | `web/app/wall/WallScreen.tsx`, `web/components/{WallClip,ProgressRing,VoteQr,HookDot}.tsx` |
| `/results` | `web/app/results/{ResultsView,ResultsScreen}.tsx`, `web/lib/results.ts` |
| Încărcare | `web/components/LoadingScreen.tsx` |
| Date | `contract/CONTRACT.md`, `contract/mock.json`, `web/lib/contract.ts` |

Capturi de referință în fișierele proiectului: `branch-mario-design/`, `fix-results-layout/`, `sync-fixes/`, `vote-screen/`, `wall-results/`.
