"""Beat grid + drop finder. Usage: python beats.py song.mp3 [drop_sec] > beats.json
Picks the biggest sustained energy jump as the drop (unless drop_sec given) and
returns beats for the window [drop-8s, drop+22s], relative to window start."""
import json, sys
import librosa, numpy as np

path = sys.argv[1]
y, sr = librosa.load(path, sr=22050, mono=True)
tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr, units="frames")
beats = librosa.frames_to_time(beat_frames, sr=sr)
rms = librosa.feature.rms(y=y)[0]
t = librosa.frames_to_time(np.arange(len(rms)), sr=sr)
hop = t[1]

def mean(a, b):
    i, j = int(a / hop), int(b / hop)
    return float(rms[max(i, 0):max(j, i + 1)].mean())

if len(sys.argv) > 2:
    drop = float(sys.argv[2])
else:
    # score = energy of next 8s / energy of previous 4s, only on beats, skip intro/outro
    cand = [b for b in beats if 12 < b < len(y) / sr - 25]
    drop = max(cand, key=lambda b: mean(b, b + 8) / (mean(b - 4, b) + 1e-6) * mean(b, b + 8))
drop = float(beats[np.argmin(abs(beats - drop))])  # snap to beat
start = drop - 8.0
# kick-ish onsets (low band) to mark hard-cut candidates inside the drop
onset = librosa.onset.onset_strength(y=y, sr=sr, fmax=200)
kicks = librosa.onset.onset_detect(onset_envelope=onset, sr=sr, units="time", backtrack=False)
win = lambda xs: [round(float(x - start), 3) for x in xs if start <= x < start + 30]
print(json.dumps({
    "file": path.split("/")[-1], "bpm": round(float(np.atleast_1d(tempo)[0]), 2),
    "audioStartSec": round(start, 3), "dropAt": 8.0,
    "beats": win(beats), "kicks": win(kicks),
}, indent=1))
