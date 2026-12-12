"""Render queued clips -> media/clips/<id>.mp4 (1080x1920, H.264, ~10s, hook audio from the song).
pov_text: the label's video cut on its own shot list, moment text on top.
lyric_slideshow: one still per shot (held), darkened, text centered.
fan_edit: a cut on every beat, shots taken from the whole video, every other cut punched in.
song_when: like pov_text, text in a white "Piesa asta când…" box (TikTok caption style).
festival: festival-reel look (docs/REEL-STYLE.md): fast beat cuts, small lowercase caption + gold song tag under the video.
Run by hand: `.venv/bin/python -m app.render` (renders every queued clip)."""
import json, os, re, subprocess, tempfile, traceback
from pathlib import Path
import librosa
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from . import db

W, H, FPS = 1080, 1920, 30
CLIPS = db.ROOT / "worker" / "media" / "clips"
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
CAPTION_FONT = "/System/Library/Fonts/Supplemental/Arial Black.ttf"  # heavier, reel-caption look
FG_W, FG_H = 1404, 790  # source fit inside the vertical frame (slightly zoomed), blurred copy fills the rest
AI_LABEL = "text AI"  # event rule: AI text burned into a file stays labelled (small corner tag); the web UI labels every clip


def ai_tag(d):
    """Discreet corner tag, only on clips that carry burned-in AI text (Andrei: label out of the video, into the UI)."""
    d.text((W - 60, H - 90), AI_LABEL, font=ImageFont.truetype(FONT, 26), fill=(255, 255, 255, 150), anchor="rs",
           stroke_width=2, stroke_fill=(0, 0, 0, 150))


def _wrap(d, text, font, max_w):
    lines, cur = [], ""
    for w in text.split():
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=font) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def overlay_png(text: str | None, center: bool, path: Path, boxed: bool = False):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    big, small = ImageFont.truetype(CAPTION_FONT, 60 if boxed else 72), ImageFont.truetype(FONT, 34)
    lines = _wrap(d, text, big, W - 260) if text else []  # stays clear of the reel UI buttons on the right
    lh = 84 if boxed else 96
    y = (H - lh * len(lines)) // 2 if center else 250  # above the video band, below the top app bar
    if boxed and lines:
        bw = max(d.textlength(ln, font=big) for ln in lines) + 80
        d.rounded_rectangle(((W - bw) // 2, y - 30, (W + bw) // 2, y + lh * len(lines) + 20), 28, fill="white")
    for ln in lines:
        if boxed:
            d.text((W // 2, y), ln, font=big, fill="black", anchor="ma")
        else:
            d.text((W // 2, y), ln, font=big, fill="white", anchor="ma", stroke_width=6, stroke_fill="black")
        y += lh
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    shadow.putalpha(img.getchannel("A").point(lambda a: a * 0.7))
    img = Image.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)), img)
    d = ImageDraw.Draw(img)
    if text:
        ai_tag(d)
    img.save(path)


NEUE = "/System/Library/Fonts/HelveticaNeue.ttc"


def festival_png(caption: str, title: str, artist: str, path: Path):
    """Small lowercase caption + gold song tag, text only, under the video + corner AI tag."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    cap = ImageFont.truetype(NEUE, 50, index=10)  # Helvetica Neue Medium
    y = int(H * 0.705)  # bottom (Andrei): just under the video band, above the phone card footer
    for ln in _wrap(d, caption, cap, W - 300):
        d.text((W // 2, y), ln, font=cap, fill="white", anchor="ma"); y += 62
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.putalpha(img.getchannel("A").point(lambda a: a * .8))
    img = Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(6)), img); d = ImageDraw.Draw(img)
    # song tag: text only, no box (Andrei), gold title under the caption, still inside the top quarter
    b1, b2 = ImageFont.truetype(NEUE, 26, index=1), ImageFont.truetype(NEUE, 40, index=1)
    y += 18
    d.text((W // 2, y), title.upper(), font=b2, fill="#e3c27f", anchor="ma", stroke_width=3, stroke_fill="black")
    d.text((W // 2, y + 50), artist.upper(), font=b1, fill="white", anchor="ma", stroke_width=3, stroke_fill="black")
    ai_tag(d)
    img.save(path)


_CROP: dict[str, str] = {}


def letterbox_crop(video: str) -> str:
    """'crop=w:h:x:y,' that removes black bars (most common cropdetect over 3 samples), '' if none. Cached."""
    if video not in _CROP:
        dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                                             "-of", "csv=p=0", video]))
        seen: dict[str, int] = {}
        for f in (0.25, 0.5, 0.75):
            err = subprocess.run(["ffmpeg", "-ss", str(dur * f), "-i", video, "-t", "4", "-vf",
                                  "cropdetect=limit=24:round=2", "-f", "null", "-"], capture_output=True, text=True).stderr
            for m in re.findall(r"crop=(\d+):(\d+):(\d+):(\d+)", err):
                seen[m] = seen.get(m, 0) + 1
        w, h, x, y = max(seen, key=seen.get) if seen else ("0", "0", "0", "0")
        _CROP[video] = f"crop={w}:{h}:{x}:{y}," if int(h) > 0 and (int(x) or int(y)) else ""
    return _CROP[video]


def _bumps(times, amp, decay):
    """Expression in t: a spike of `amp` at each time, decaying exponentially (punch-ins, flashes)."""
    return "+".join(f"{amp}*exp(-(t-{t:.3f})/{decay})*gte(t,{t:.3f})" for t in times) or "0"


def source_fps(video: str) -> str:
    """Keep the source frame rate (24/25 fps): forcing 30 duplicates frames and makes motion judder."""
    r = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries",
                                 "stream=r_frame_rate", "-of", "csv=p=0", video], text=True).strip()
    n, d = (r.split("/") + ["1"])[:2]
    return str(round(int(n) / int(d))) if int(d) else str(FPS)


def ffmpeg_cmd(video, audio, png, segs, start, dur, still, out, punch=False, beats=()):
    """Reel look (toned down): source fit in the middle over a blurred copy of itself, light punch-ins on the beat,
    soft flash on every other cut, light grade, loudnorm."""
    lb = letterbox_crop(video)
    fps = source_fps(video)
    parts, cuts, t = [], [], 0.0
    for i, (s, e) in enumerate(segs):
        r = 1.0  # speed ramp off (Andrei: "a little too much effects")
        src = f"trim=start={s}:end={s + 0.05},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={e - s}" \
            if still else f"trim=start={s}:end={s + (e - s) * r},setpts=(PTS-STARTPTS)/{r}"
        parts.append(f"[0:v]{src},{lb}scale={FG_W}:{FG_H}:force_original_aspect_ratio=increase,"
                     f"crop={FG_W}:{FG_H},setsar=1,fps={fps},trim=duration={e - s}[v{i}]")
        t += e - s
        cuts.append(t)
    zoom = "1+" + (
        _bumps(beats[::2], 0.04, 0.12) if punch else _bumps(beats[::4], 0.02, 0.2) if still else _bumps(beats[::4], 0.03, 0.15))
    flash = _bumps(cuts[:-1:2], 0.12, 0.06)  # toned down: soft flash on every other cut
    dark = -0.12 if still else 0
    fade_out = max(dur - 0.4, 0)
    graph = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(segs))) + \
        f"concat=n={len(segs)}:v=1:a=0,split[a][b];" \
        f"[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=10:2,scale={W}:{H},eq=brightness=-0.18[bg];" \
        f"[b]scale=w='trunc({FG_W}*({zoom})/2)*2':h=-2:eval=frame,crop={W}:{FG_H}[fg];" \
        f"[bg][fg]overlay=0:{(H - FG_H) // 2},eq=contrast=1.04:saturation=1.08:brightness='{dark}+{flash}':eval=frame," \
        f"vignette=PI/9[base];[base][2:v]overlay=0:0,format=yuv420p[v];" \
        f"[1:a]loudnorm=I=-11:TP=-1.5:LRA=11,aresample=48000,afade=t=in:d=0.15,afade=t=out:st={fade_out}:d=0.4[a]"
    return ["ffmpeg", "-y", "-v", "error", "-i", video, "-ss", str(start), "-t", str(dur), "-i", audio,
            "-i", str(png), "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-t", str(dur),
            "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-c:a", "aac", "-b:a", "192k",
            "-movflags", "+faststart", str(out)]


def beats_of(audio: str, start: float, dur: float) -> list[float]:
    y, sr = librosa.load(audio, sr=22050, offset=start, duration=dur)
    return [float(t) for t in librosa.beat.beat_track(y=y, sr=sr, units="time")[1]]


def beat_cuts(audio: str, start: float, dur: float, song_shots: list, min_len=0.7) -> list[list[float]]:
    """One segment per beat of the hook, each from a different shot of the whole video (fan-edit montage)."""
    b = beats_of(audio, start, dur)
    pts = [0.0]
    for t in list(b) + [dur]:
        if t - pts[-1] >= min_len and dur - t >= min_len or t == dur:
            pts.append(float(t))
    lens = [b - a for a, b in zip(pts, pts[1:])]
    pool = [s for s in song_shots if s[1] - s[0] >= max(lens) + 0.2] or [[0.0, 1e9]]
    step = max(1, len(pool) // len(lens))
    return [[round(pool[(i * step) % len(pool)][0] + 0.1, 2), round(pool[(i * step) % len(pool)][0] + 0.1 + L, 2)]
            for i, L in enumerate(lens)]


def render_clip(clip: dict):
    CLIPS.mkdir(parents=True, exist_ok=True)
    start, end = clip["start_s"], clip["end_s"]
    segs = clip["shots"] or [[start, end]]
    still, fan, fest = clip["format"] == "lyric_slideshow", clip["format"] in ("fan_edit", "festival"), clip["format"] == "festival"
    dur = round(end - start, 2)
    beats = beats_of(clip["audio_path"], start, dur)
    with db.pool.connection() as c:
        c.execute("update clips set beats_s=%s where id=%s", (json.dumps([round(b, 2) for b in beats]), clip["id"]))
    if fan:
        segs = beat_cuts(clip["audio_path"], start, dur, clip["song_shots"] or [], min_len=0.45 if fest else 0.7)
    out = CLIPS / f"{clip['id']}.mp4"
    # rename at the end: the wall never sees a half-written file; pid in the name so two renderers can't clobber
    tmp = out.with_suffix(f".{os.getpid()}.part.mp4")
    with tempfile.TemporaryDirectory() as td:
        png = Path(td) / "o.png"
        with db.pool.connection() as c:
            captions = c.execute("select captions from app_state").fetchone()["captions"]
        if fest:  # the quiet caption is the format itself: always burned in (web skips its overlay for festival)
            festival_png(clip["moment_ro"].lower(), clip["title"], clip["artist"], png)
        else:
            overlay_png(clip["moment_ro"] if captions else None, center=still, path=png, boxed=clip["format"] == "song_when")
        subprocess.run(ffmpeg_cmd(clip["video_path"], clip["audio_path"], png, segs, start,
                                  dur, still, tmp, punch=fan, beats=beats), check=True)
    tmp.replace(out)


def render_queued(song_id: str | None = None):
    with db.pool.connection() as c:
        rows = c.execute(
            """select c.id, c.format, c.moment_ro, c.shots, h.start_s, h.end_s, s.audio_path, s.video_path, s.shots as song_shots, s.title, s.artist
               from clips c join hooks h on h.id=c.hook_id join songs s on s.id=h.song_id
               where c.status='queued' and (%s::text is null or s.id=%s) order by c.batch, c.seq""",
            (song_id, song_id)).fetchall()
    for clip in rows:
        with db.pool.connection() as c:  # atomic claim: another renderer (old worker still exiting) may have it
            if not c.execute("update clips set status='rendering' where id=%s and status='queued' returning id",
                             (clip["id"],)).fetchone():
                continue
        status = "failed"
        for attempt in (1, 2):  # one retry: a hiccup shouldn't leave a hole on the wall
            try:
                render_clip(clip)
                status = "ready"
                break
            except Exception:
                traceback.print_exc()
        with db.pool.connection() as c:
            c.execute("update clips set status=%s, rev=rev+1 where id=%s", (status, clip["id"]))
        print(f"[render] {clip['id']} {clip['format']}: {status}")


def rerender_ready(song_first: str | None = None):
    """Re-render every ready clip in place (captions toggled). Status stays 'ready': the wall keeps the old
    file until the new one is renamed over it, then rev+1 changes video_url. Current song first."""
    with db.pool.connection() as c:
        rows = c.execute(
            """select c.id, c.format, c.moment_ro, c.shots, h.start_s, h.end_s, s.audio_path, s.video_path, s.shots as song_shots, s.title, s.artist
               from clips c join hooks h on h.id=c.hook_id join songs s on s.id=h.song_id
               where c.status='ready' order by (s.id = %s) desc, c.batch, c.seq""", (song_first,)).fetchall()
    for clip in rows:
        try:
            render_clip(clip)
        except Exception:
            traceback.print_exc(); continue  # old file stays, still playable
        with db.pool.connection() as c:
            c.execute("update clips set rev=rev+1 where id=%s", (clip["id"],))
        print(f"[rerender] {clip['id']}")


if __name__ == "__main__":  # re-render failed clips by hand: .venv/bin/python -m app.render
    db.pool.open(wait=True)
    with db.pool.connection() as c:
        c.execute("update clips set status='queued' where status='failed'")
    render_queued()
