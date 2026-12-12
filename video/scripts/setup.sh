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
ls public/ui
