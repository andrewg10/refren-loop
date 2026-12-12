#!/bin/sh
# Copies the official footage/music (not in git) into public/ and builds placeholder SFX.
set -e
cd "$(dirname "$0")/.."
SRC=../worker/media/demo
mkdir -p public/footage public/music public/sfx public/clips public/fonts
cp -n ../worker/assets/fonts/TikTokSans.ttf public/fonts/ || true
for n in aici imperfect my_favourite_man back_to_me yalla; do cp -n "$SRC/$n.mp4" public/footage/ || true; done
cp -n "$SRC/aici.mp3" public/music/ || true
# REFREN Loop's own generated reels (product shots)
for c in aici_b1_1 aici_b1_2 my_favourite_man_b1_1; do cp -n "../worker/media/clips/$c.mp4" public/clips/ || true; done
# Placeholder SFX, synthesized (swap with real files, same names)
ff() { ffmpeg -v error -y "$@"; }
ff -f lavfi -i "aevalsrc='0.9*sin(2*PI*(55-30*t)*t)*exp(-3.5*t)':s=48000:d=1.6" public/sfx/impact.wav
ff -f lavfi -i "anoisesrc=d=0.45:c=pink:a=0.6" -af "highpass=f=600,lowpass=f=5000,afade=t=in:d=0.2,afade=t=out:st=0.2:d=0.25" public/sfx/whoosh.wav
ff -f lavfi -i "anoisesrc=d=2:c=white:a=0.35" -af "highpass=f=1500,afade=t=in:d=1.9:curve=exp,volume=1.5" public/sfx/riser.wav
ls public/*
