# REFREN Loop V1: design (Mario + Claude, 12 dec 2026)

Pentru Andrei. Direcția B „Consolă de regie”, combinată cu moodboard-ul lui Andrei (premium).
Ecrane desenate pe canvas (live, cu Play): https://claude.ai/artifact/Ao3ZMGiGJKbNTLbxrtekXN
Sursa ecranelor e în acest folder: `*.dc.html` (HTML cu CSS inline, citibil direct; ignoră tag-urile `<x-dc>`, `{{...}}` și `sc-for`, sunt șablonul canvas-ului). `canvas.json` = pozițiile pe canvas. `board-referinte.html` = board-ul de referințe (deschide în browser).

## Ecrane și rute propuse
| Fișier | Rută | Scop |
|---|---|---|
| Acasa | `/` | link/fișier nou, sesiunea live, piesele |
| Import | `/piese/noua` | link YouTube doar pentru metadate, fișier urcat, bifă drepturi, formate, stări |
| Main | `/live` | consola operatorului: piese, hook-uri, clipuri, faze, voturi, QR, „Închide votul” |
| Istoric | `/istoric` | tabel sesiuni, filtru pe piesă |
| Raport | `/istoric/[id]` | raport pe alb, export PDF |
| Setări | `/setari` | Clipuri, Vot, Proiector, Operator (PIN), Date |
`/wall`, `/vote`, `/results` rămân cele din main.

## Reguli de design
- Negru `#080808` + crem `#f0e6d3`; auriu `#c9a96e` doar pe acțiunea principală și liderul; violet `#9250e8` doar lumină; `--dim` `#a39b8c`; linii `#24211c`, borduri `#3a352d`.
- Fonturi: Libre Caslon Text 400 pe titluri (−2%), **Instrument Sans** pentru text (înlocuiește Inter), IBM Plex Mono pentru etichete 11–12px majuscule.
- Linii de 1px în loc de cutii; colț 12px; bară sus „pilulă” cu blur; un singur „obiect erou” pe ecran.
- Mișcare UI ≤300ms; titlurile urcă 1,1s `cubic-bezier(.22,1,.36,1)`; respectă `prefers-reduced-motion`.
- Raportul exportat: hârtie `#F7F7F5`, cerneală `#222F30`, text secundar `#5E6B6B`.
- Text generat cu AI rămâne etichetat pe fiecare ecran. Cifrele din ecrane sunt exemple.

## Decizii luate (Mario, 12 dec)
- V1 = azi. Fără login.
- YouTube: **fără download**. Linkul aduce doar titlu, artist, copertă; clipurile se taie din fișierul urcat de deținătorul drepturilor, cu bifă obligatorie (termenii YouTube din 17 mar 2025 interzic descărcarea fără acord).
- Operator: PIN simplu pe consolă (propunere, de confirmat).

## Ce are nevoie V1 de la backend (Andrei, pentru discuție; nimic nu e în CONTRACT încă)
- Upload fișier + metadate piesă dintr-un link; listă piese; listă sesiuni (istoric) cu voturi pe clip/hook/format, câștigător, fraza learning; export PDF/clip câștigător.
- Setări persistente (formate active, durata votului, închidere automată, captions).
- Orice endpoint nou: întâi în `contract/CONTRACT.md`.

## Întrebări deschise pentru Andrei
1. Poate worker-ul primi fișiere video urcate (limită de mărime) și să extragă titlu/artist din link?
2. Unde ținem istoricul: DB-ul existent? Cât timp se păstrează?
3. Telefon: ecranele de acum sunt doar desktop; variantele mobile urmează.
