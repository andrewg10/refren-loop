"""Render queued clips -> media/clips/<id>.mp4 (1080x1920, H.264, ~10s, hook audio from the song).
pov_text: the label's video cut on its own shot list, moment text on top.
lyric_slideshow: one still per shot (held), darkened, text centered.
Run by hand: `.venv/bin/python -m app.render` (renders every queued clip)."""
import subprocess, tempfile, traceback
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from . import db

W, H, FPS = 1080, 1920, 30
CLIPS = db.ROOT / "worker" / "media" / "clips"
FONT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
AI_LABEL = "Text generat cu AI · fan edit demo"  # event rule: all AI content labelled


def _wrap(d, text, font, max_w):
    lines, cur = [], ""
    for w in text.split():
        t = f"{cur} {w}".strip()
        if d.textlength(t, font=font) <= max_w or not cur:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def overlay_png(text: str, center: bool, path: Path):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    big, small = ImageFont.truetype(FONT, 76), ImageFont.truetype(FONT, 34)
    lines = _wrap(d, text, big, W - 160)
    lh = 96
    y = (H - lh * len(lines)) // 2 if center else 360
    for ln in lines:
        d.text((W // 2, y), ln, font=big, fill="white", anchor="ma", stroke_width=6, stroke_fill="black")
        y += lh
    d.text((W // 2, H - 150), AI_LABEL, font=small, fill=(255, 255, 255, 220), anchor="ma",
           stroke_width=3, stroke_fill="black")
    img.save(path)


def ffmpeg_cmd(video, audio, png, segs, start, dur, still, out):
    parts = []
    for i, (s, e) in enumerate(segs):
        src = f"trim=start={s}:end={s + 0.05},setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration={e - s}" \
            if still else f"trim=start={s}:end={e},setpts=PTS-STARTPTS"
        parts.append(f"[0:v]{src},scale=-2:{H},crop={W}:{H},setsar=1,fps={FPS}[v{i}]")
    look = ",eq=brightness=-0.12" if still else ""
    fade_out = max(dur - 0.5, 0)
    graph = ";".join(parts) + ";" + "".join(f"[v{i}]" for i in range(len(segs))) + \
        f"concat=n={len(segs)}:v=1:a=0{look}[base];[base][2:v]overlay=0:0,format=yuv420p[v];" \
        f"[1:a]afade=t=in:d=0.3,afade=t=out:st={fade_out}:d=0.5[a]"
    return ["ffmpeg", "-y", "-v", "error", "-i", video, "-ss", str(start), "-t", str(dur), "-i", audio,
            "-i", str(png), "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-t", str(dur),
            "-c:v", "libx264", "-preset", "veryfast", "-crf", "22", "-c:a", "aac", "-b:a", "160k",
            "-movflags", "+faststart", str(out)]


def render_clip(clip: dict):
    CLIPS.mkdir(parents=True, exist_ok=True)
    start, end = clip["start_s"], clip["end_s"]
    segs = clip["shots"] or [[start, end]]
    still = clip["format"] == "lyric_slideshow"
    out = CLIPS / f"{clip['id']}.mp4"
    tmp = out.with_suffix(".part.mp4")  # rename at the end: the wall never sees a half-written file
    with tempfile.TemporaryDirectory() as td:
        png = Path(td) / "o.png"
        overlay_png(clip["moment_ro"], center=still, path=png)
        subprocess.run(ffmpeg_cmd(clip["video_path"], clip["audio_path"], png, segs, start,
                                  round(end - start, 2), still, tmp), check=True)
    tmp.replace(out)


def render_queued(song_id: str | None = None):
    with db.pool.connection() as c:
        rows = c.execute(
            """select c.id, c.format, c.moment_ro, c.shots, h.start_s, h.end_s, s.audio_path, s.video_path
               from clips c join hooks h on h.id=c.hook_id join songs s on s.id=h.song_id
               where c.status='queued' and (%s::text is null or s.id=%s) order by c.batch, c.seq""",
            (song_id, song_id)).fetchall()
    for clip in rows:
        with db.pool.connection() as c:
            c.execute("update clips set status='rendering' where id=%s", (clip["id"],))
        try:
            render_clip(clip)
            status = "ready"
        except Exception:
            traceback.print_exc()
            status = "failed"
        with db.pool.connection() as c:
            c.execute("update clips set status=%s where id=%s", (status, clip["id"]))
        print(f"[render] {clip['id']} {clip['format']}: {status}")


if __name__ == "__main__":
    db.pool.open(wait=True)
    render_queued()
