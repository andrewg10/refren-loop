# Reel style: what we measured on public festival reels (@hackstage.ai contest, TikTok, 12 Dec)

Studied 4 public reels locally (worker/media/refs, gitignored, never committed or shown). We copy the editing *style* only: no footage, logo, colors or branding.

| Measured | Value |
|---|---|
| Cut length (PySceneDetect) | avg 0.7–1.0 s, drops at 0.3–0.4 s, a long 4 s hero shot at the start |
| Caption | one short line, lowercase, meme tone ("when bro is…"), small white sans, mid-frame, static for the whole reel |
| Motion graphics | a small lower-third badge (2 lines, caps, coloured box) that changes every few seconds; a corner logo |
| Frame | often 1:1 content in a 9:16 frame; crowd, lights, fireworks; overexposed flash frames |

What it means for REFREN Loop:
- Our beat cuts (fan_edit, min 0.45 s) land in the same 0.7–1.0 s range.
- Their text is *quiet*: small and static. Our kinetic caption is louder; both are now possible (`captions` setting + web overlay).
- Samples ("festival" look: fast beat cuts, small lowercase caption, lower-third badge with song/artist in our violet/gold): `worker/media/compare/festival_aici_{1,2,3}.mp4` (local only).
