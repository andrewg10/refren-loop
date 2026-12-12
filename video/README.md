# REFREN Loop – promo premium (Remotion)

Motion-graphics promo, 1080x1920, 30 fps, 30 s. Separate from the app; nothing in web/ or worker/ is touched.
Everything re-skinnable (texts, colours, numbers, icons, paths, 3D intensity, transition style, `size`) is in `src/config.ts`.

```bash
npm install && npm run setup   # copies the REFREN reels shown inside the UI mockups (not in git)
npm run preview                # out/preview-scenes-1-2.mp4 (0–8 s)
npm run render                 # out/refren-loop-promo.mp4
npm run studio
```

Scene changes on the 120 BPM grid (0.5 s/beat): 0.0 · 3.0 · 8.0 · 14.0 · 20.0 · 24.0 s. Taps on beats 10.0, 11.0, 12.0 s.
Audio: `config.audio.music` / `config.audio.voiceover` are empty slots (silent render). VO script with timestamps: `config.vo`.
Missing: a logo file (`config.brand.logo`, wordmark used meanwhile). Vote numbers and the lesson text in the UI are illustrative.
