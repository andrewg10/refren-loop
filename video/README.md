# REFREN Loop – promo premium (Remotion)

Motion-graphics promo, 1080x1920, 30 fps, 30 s. Separate from the app; nothing in web/ or worker/ is touched.
Everything re-skinnable (texts, colours, numbers, icons, paths, 3D intensity, transition style, `size`) is in `src/config.ts`.

```bash
npm install && npm run setup   # copies the REFREN reels shown inside the UI mockups (not in git)
npm run preview                # out/preview-scenes-1-2.mp4 (0–8 s)
npm run render                 # out/refren-loop-promo.mp4
npm run studio
```

Music: official "Aici" from 76.46 s of the song (`config.audio`), drop at promo 3.0 s. Scene changes sit on the track's beats (143.5 BPM): 3.0 · 7.92 · 14.1 · 19.86 · 23.97 s; vote taps at 9.99, 10.83, 11.64 s.
Sound effects: synthesized by `npm run setup` into `public/sfx` (whoosh, shine, pop, tap, impact), timed in `config.sfx`. Voiceover slot is empty; script in `config.vo`.
Missing: a logo file (`config.brand.logo`, wordmark used meanwhile). Vote numbers and the lesson text in the UI are illustrative.
