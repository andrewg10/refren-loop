"""Hook finder: pick the N best 7-15s windows of a song (no AI, pure signal)."""
from dataclasses import dataclass
import numpy as np
import librosa

MIN_S, MAX_S, TARGET_S = 7.0, 15.0, 10.5
MIN_GAP_S = 20.0  # hooks must start >=20s apart (no 2 clips from the same spot)

@dataclass
class Hook:
    start_s: float
    end_s: float
    score: float
    reason_ro: str

def _norm(x):
    x = np.asarray(x, dtype=float)
    r = x.max() - x.min()
    return (x - x.min()) / r if r > 1e-9 else np.zeros_like(x)

def find_hooks(path: str, n: int = 3, sr: int = 22050) -> list[Hook]:
    y, sr = librosa.load(path, sr=sr, mono=True)
    dur = len(y) / sr
    hop = 512
    rms = librosa.feature.rms(y=y, hop_length=hop)[0]
    onset = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    chroma = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=hop * 4)
    # repetition: how similar each chroma frame is to the rest of the song (chorus = repeated)
    ssm = chroma.T @ chroma
    ssm /= (np.linalg.norm(chroma, axis=0)[:, None] * np.linalg.norm(chroma, axis=0)[None, :] + 1e-9)
    rep = _norm(ssm.mean(axis=1))
    t_rms = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=hop)
    t_rep = librosa.frames_to_time(np.arange(len(rep)), sr=sr, hop_length=hop * 4)
    energy = _norm(np.convolve(rms, np.ones(20) / 20, mode="same"))
    onset_n = _norm(np.convolve(onset, np.ones(20) / 20, mode="same"))
    rep_i = np.interp(t_rms, t_rep, rep)
    frame_score = 0.45 * energy + 0.25 * onset_n + 0.30 * rep_i
    _, beats = librosa.beat.beat_track(onset_envelope=onset, sr=sr, hop_length=hop)
    bt = librosa.frames_to_time(beats, sr=sr, hop_length=hop)
    if len(bt) < 4:
        bt = np.arange(0, dur, 0.5)

    cands = []
    for s in bt:
        e_target = s + TARGET_S
        e = bt[np.argmin(np.abs(bt - e_target))]
        if not (MIN_S <= e - s <= MAX_S) or e > dur:
            continue
        m = (t_rms >= s) & (t_rms < e)
        if m.sum() < 10:
            continue
        cands.append((float(frame_score[m].mean()), float(s), float(e)))
    cands.sort(reverse=True)
    out: list[Hook] = []
    for sc, s, e in cands:
        if all(abs(s - h.start_s) >= MIN_GAP_S for h in out):
            out.append(Hook(round(s, 2), round(e, 2), round(sc, 3), _reason(s, e, t_rms, energy, rep_i)))
        if len(out) == n:
            break
    return sorted(out, key=lambda h: -h.score)

def _reason(s, e, t, energy, rep):
    m = (t >= s) & (t < e)
    if rep[m].mean() > 0.6:
        return "Secțiune care se repetă (refren)"
    if energy[m].mean() > 0.6:
        return "Energie maximă"
    return "Moment distinct"
