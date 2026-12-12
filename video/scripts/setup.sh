#!/bin/sh
# Copies the product media the UI mockups show (REFREN-generated reels, not in git) into public/ui.
set -e
cd "$(dirname "$0")/.."
SRC=${REFREN_MEDIA:-../worker/media/clips}
mkdir -p public/ui
cp -n "$SRC/aici_b1_2.mp4" public/ui/reel.mp4 || true
i=1
for c in aici_b1_1 my_favourite_man_b1_1 imperfect_b1_1; do
  ffmpeg -v error -y -ss 3 -i "$SRC/$c.mp4" -frames:v 1 -vf scale=360:-1 "public/ui/clip$i.jpg"; i=$((i+1))
done
# music: official track (not in git)
mkdir -p public/audio public/sfx
cp -n "${REFREN_DEMO:-../worker/media/demo}/aici.mp3" public/audio/ || true
# sound effects, synthesized (swap with real files, same names)
ff() { ffmpeg -v error -y "$@"; }
ff -f lavfi -i "anoisesrc=d=0.5:c=pink:a=0.5" -af "highpass=f=500,lowpass=f=4000,afade=t=in:d=0.25,afade=t=out:st=0.25:d=0.25" public/sfx/whoosh.wav
ff -f lavfi -i "aevalsrc='0.5*sin(2*PI*(2000+5000*t)*t)*exp(-3*t)':s=48000:d=0.9" -af "afade=t=in:d=0.15" public/sfx/shine.wav
ff -f lavfi -i "aevalsrc='0.6*sin(2*PI*(900-900*t)*t)*exp(-28*t)':s=48000:d=0.2" public/sfx/pop.wav
ff -f lavfi -i "aevalsrc='0.7*sin(2*PI*1400*t)*exp(-60*t)+0.4*sin(2*PI*180*t)*exp(-35*t)':s=48000:d=0.15" public/sfx/tap.wav
ff -f lavfi -i "aevalsrc='0.9*sin(2*PI*(60-25*t)*t)*exp(-3*t)':s=48000:d=1.5" public/sfx/impact.wav
ls public/ui public/audio public/sfx
