# REFREN Loop – promo (Remotion + FFmpeg)

Festival-aftermovie promo, 1080x1920 30 fps, 30 s. Everything re-skinnable is in `src/config.ts`.

```bash
npm install && npm run setup   # copies official footage/music (not in git), synthesizes placeholder SFX
npm run preview                # out/preview-8s.mp4 (cold open + build)
npm run render                 # out/promo.mp4
npm run render:16x9            # out/promo-16x9.mp4
npm run studio                 # live editor
```

Beat grid: `scripts/beats.py` (librosa, run with `../worker/.venv/bin/python`) writes `src/beats.json`.
Music: "Aici" 71.46 s → 101.46 s, 143.5 BPM, drop at promo 0:08 (song 79.46 s).
