"""Render queued clips -> media/clips/<id>.mp4 (1080x1920, H.264, ~10s, hook audio from the song).
pov_text: the label's video cut on its own shot list, moment text on top.
lyric_slideshow: one still per shot (held), darkened, text centered.
fan_edit: a cut on every beat, shots taken from the whole video, every other cut punched in.
song_when: like pov_text, text in a white "Piesa asta când…" box (TikTok caption style).
festival: festival-reel look (docs/REEL-STYLE.md): fast beat cuts, BeachPlease POV caption above the video + gold song tag under it.
Captions follow @beachplease reels: POV layout (black, 16:9 video, sentence-case TikTok Sans Bold above) for pov_text/fan_edit/festival,
UPPERCASE outlined subtitle for lyric_slideshow, TikTok white box for song_when.
Run by hand: `.venv/bin/python -m app.render` (renders every queued clip)."""
import json, os, re, subprocess, tempfile, traceback
from pathlib import Path
import librosa
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from . import db

W, H, FPS = 1080, 1920, 30
CLIPS = db.ROOT / "worker" / "media" / "clips"
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FG_W, FG_H = 1404, 790  # source fit inside the vertical frame (slightly zoomed), blurred copy fills the rest
AI_LABEL = "text AI"  # event rule: AI text burned into a file stays labelled (small corner tag); the web UI labels every clip


def ai_tag(d):
    """Discreet corner tag, only on clips that carry burned-in AI text (Andrei: label out of the video, into the UI)."""
    d.text((W - 60, H - 90), AI_LABEL, font=tt(26, 600), fill=(255, 255, 255, 150), anchor="rs",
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


NEUE = "/System/Library/Fonts/HelveticaNeue.ttc"
# BeachPlease reels (@beachplease, studied 12 Dec, docs/REEL-STYLE.md) use the TikTok/IG in-app text font.
# TikTok Sans (OFL, Google Fonts) is that font; bundled so the look doesn't depend on the Mac's fonts.
TT_SANS = str(Path(__file__).resolve().parents[1] / "assets" / "fonts" / "TikTokSans.ttf")
VID_H = W * 9 // 16 // 2 * 2     # BeachPlease POV layout: 16:9 video, full width, centred on black
VID_Y = (H - VID_H) // 2


def tt(size: int, weight: int):
    f = ImageFont.truetype(TT_SANS, size)
    f.set_variation_by_axes([weight if a["name"] in (b"Weight", "Weight") else a["default"] for a in f.get_variation_axes()])
    return f


def pov_case(text: str) -> str:
    """BeachPlease writes captions in sentence case with POV in caps ("POV: It's July 2027 and...")."""
    t = text.strip()
    if t.lower().startswith("pov"):
        rest = t[3:].lstrip(" :")
        return "POV: " + (rest[:1].upper() + rest[1:])
    return t[:1].upper() + t[1:]


def pov_png(text: str, path: Path, tag: tuple[str, str] | None = None):
    """BeachPlease POV reel: white TikTok Sans Bold, sentence case, centred on the black band above the video.
    No stroke, no box, no glow (black background). Measured on their reels: ~36px on a 1080 frame (Andrei: a bit smaller, 34), tight leading,
    lines up to ~820px, block ~150px above the video. Optional song tag on the black band under the video."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(img)
    f, lh = tt(34, 700), 40
    lines = _wrap(d, pov_case(text), f, 860)
    y = VID_Y - 150 - lh * len(lines)
    for ln in lines:
        d.text((W // 2, y), ln, font=f, fill="white", anchor="ma"); y += lh
    if tag:
        y = VID_Y + VID_H + 120
        d.text((W // 2, y), tag[0].upper(), font=tt(34, 800), fill="#e3c27f", anchor="ma")
        d.text((W // 2, y + 46), tag[1].upper(), font=tt(24, 600), fill="white", anchor="ma")
    ai_tag(d)
    img.save(path)


def overlay_png(text: str | None, center: bool, path: Path, boxed: bool = False):
    """Captions over the video. Unboxed = BeachPlease talking-head subtitle: UPPERCASE TikTok Sans SemiBold,
    white with a thin black outline. Boxed (song_when) = TikTok white box, black TikTok Sans Bold."""
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if text and not boxed:
        text = text.upper()
    big = tt(50, 700) if boxed else tt(52, 600)
    lines = _wrap(d, text, big, W - 220) if text else []  # stays clear of the reel UI buttons on the right
    lh = 68 if boxed else 58
    y = (H - lh * len(lines)) // 2 if center else (250 if boxed else int(H * 0.705) - lh * len(lines) - 40)
    if boxed and lines:
        bw = max(d.textlength(ln, font=big) for ln in lines) + 70
        d.rounded_rectangle(((W - bw) // 2, y - 26, (W + bw) // 2, y + lh * len(lines) + 14), 22, fill="white")
    for ln in lines:
        if boxed:
            d.text((W // 2, y), ln, font=big, fill="black", anchor="ma")
        else:
            d.text((W // 2, y), ln, font=big, fill="white", anchor="ma", stroke_width=3, stroke_fill="black")
        y += lh
    if text and not boxed:  # the soft shadow under their outline
        sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.putalpha(img.getchannel("A").point(lambda a: a * 0.45))
        img = Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(5)), img)
    d = ImageDraw.Draw(img)
    if text:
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


def ffmpeg_cmd(video, audio, png, segs, start, dur, still, out, punch=False, beats=(), pov=False):
    """Source fit in the middle over a blurred copy of itself, played as in the original video: no zoom pulse,
    no flash, no grade (Andrei: effects only on the text). `punch`/`beats` are kept for the callers, unused.
    pov=True: BeachPlease POV layout instead: the 16:9 video full width, centred on plain black (caption on the band above)."""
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
    dark = -0.12 if still else 0
    fade_out = max(dur - 0.4, 0)
    graph = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(segs))) + \
        f"concat=n={len(segs)}:v=1:a=0,split[a][b];" + \
        (f"[a]nullsink;color=black:s={W}x{H}:r={fps}[bg];[b]scale={W}:{VID_H}:force_original_aspect_ratio=increase,"
         f"crop={W}:{VID_H},setsar=1[fg];[bg][fg]overlay=0:{VID_Y}:shortest=1[base];" if pov else
         f"[a]scale=270:480:force_original_aspect_ratio=increase,crop=270:480,boxblur=10:2,scale={W}:{H},eq=brightness=-0.18[bg];"
         f"[b]scale={FG_W}:-2,crop={W}:{FG_H}[fg];"
         f"[bg][fg]overlay=0:{(H - FG_H) // 2},eq=brightness={dark}[base];") + \
        "[base][2:v]overlay=0:0,format=yuv420p[v];" \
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
        # BeachPlease POV layout for the video formats when the caption is burned in; festival always (web skips its overlay)
        pov = fest or (captions and clip["format"] in ("pov_text", "fan_edit"))
        if pov:
            pov_png(clip["moment_ro"], png, tag=(clip["title"], clip["artist"]) if fest else None)
        else:
            overlay_png(clip["moment_ro"] if captions else None, center=still, path=png, boxed=clip["format"] == "song_when")
        subprocess.run(ffmpeg_cmd(clip["video_path"], clip["audio_path"], png, segs, start,
                                  dur, still, tmp, punch=fan, beats=beats, pov=pov), check=True)
    tmp.replace(out)


def trim_segs(segs: list, in_s: float, out_s: float) -> list[list[float]]:
    """Keep only [in_s, out_s] of a clip made of source segments (times are offsets inside the clip)."""
    out, t = [], 0.0
    for s, e in segs:
        a, b = max(in_s, t), min(out_s, t + (e - s))
        if b - a > 0.05:
            out.append([round(s + a - t, 2), round(s + b - t, 2)])
        t += e - s
    return out


def render_edit(clip: dict, text: str, in_s: float, out_s: float) -> Path:
    """Editor (/editor): one ready clip re-cut to [in_s, out_s] with a new caption, into <id>.edit.mp4.
    The voted file <id>.mp4 and the DB row are never touched, so an edit can't change what the room is voting on."""
    start, dur = round(clip["start_s"] + in_s, 2), round(out_s - in_s, 2)
    still, fan, fest = clip["format"] == "lyric_slideshow", clip["format"] in ("fan_edit", "festival"), clip["format"] == "festival"
    if fan:
        segs = beat_cuts(clip["audio_path"], start, dur, clip["song_shots"] or [], min_len=0.45 if fest else 0.7)
    else:
        segs = trim_segs(clip["shots"] or [[clip["start_s"], clip["end_s"]]], in_s, out_s)
    CLIPS.mkdir(parents=True, exist_ok=True)
    out = CLIPS / f"{clip['id']}.edit.mp4"
    tmp = out.with_suffix(f".{os.getpid()}.part.mp4")
    with tempfile.TemporaryDirectory() as td:
        png = Path(td) / "o.png"
        pov = clip["format"] in ("festival", "pov_text", "fan_edit")  # an edit always burns its caption in
        if pov:
            pov_png(text, png, tag=(clip["title"], clip["artist"]) if fest else None)
        else:
            overlay_png(text, center=still, path=png, boxed=clip["format"] == "song_when")
        subprocess.run(ffmpeg_cmd(clip["video_path"], clip["audio_path"], png, segs, start, dur, still, tmp, punch=fan, pov=pov), check=True)
    tmp.replace(out)
    return out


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
