"""Собирает вертикальный ролик (Reels/Shorts) 1080×1920 из кадров:
плавный наезд камеры на каждом кадре + переходы. Нужен ffmpeg (на GitHub он уже есть).
Если положить файл assets/music.mp3 (музыка без авторских прав), она будет добавлена тихо на фон."""
import os, subprocess, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
TRANS = ["fade", "slideleft", "smoothup", "fadeblack", "wipeleft", "circleopen"]


def build(frames, out_path, per=3.4, tr=0.5, fps=30, seed=0):
    tmp = tempfile.mkdtemp()
    paths = []
    for i, im in enumerate(frames):
        p = os.path.join(tmp, f"f{i}.jpg")
        im.save(p, quality=92)
        paths.append(p)
    n = len(paths)
    dur = [per + (1.2 if i == n - 1 else 0) for i in range(n)]  # последний кадр (контакты) дольше
    cmd = ["ffmpeg", "-y", "-loglevel", "error"]
    for p, d in zip(paths, dur):
        cmd += ["-loop", "1", "-t", f"{d + tr:.2f}", "-i", p]
    music = os.path.join(HERE, "assets", "music.mp3")
    has_music = os.path.exists(music)
    if has_music:
        cmd += ["-stream_loop", "-1", "-i", music]
    parts = []
    for i, d in enumerate(dur):
        fr = int((d + tr) * fps)
        zin = i % 2 == 0  # чередуем: наезд / отъезд
        z = "min(1+0.0009*on,1.08)" if zin else "max(1.08-0.0009*on,1)"
        parts.append(f"[{i}:v]scale=2160:3840,zoompan=z='{z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
                     f":d={fr}:s=1080x1920:fps={fps},format=yuv420p,setsar=1[v{i}]")
    last, offset = "v0", 0.0
    for i in range(1, n):
        offset += dur[i - 1]
        t = TRANS[(seed + i) % len(TRANS)]
        parts.append(f"[{last}][v{i}]xfade=transition={t}:duration={tr}:offset={offset:.2f}[x{i}]")
        last = f"x{i}"
    total = sum(dur) + tr
    graph = ";".join(parts)
    if has_music:
        graph += f";[{n}:a]volume=0.35,afade=t=in:d=1,afade=t=out:st={total - 1.5:.2f}:d=1.5[a]"
    cmd += ["-filter_complex", graph, "-map", f"[{last}]"]
    if has_music:
        cmd += ["-map", "[a]", "-c:a", "aac", "-b:a", "128k"]
    cmd += ["-t", f"{total:.2f}", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21",
            "-pix_fmt", "yuv420p", "-r", str(fps), "-movflags", "+faststart", out_path]
    subprocess.run(cmd, check=True)
    return out_path
