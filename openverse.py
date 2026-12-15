"""Openverse (api.openverse.org) — бесплатный поиск медиа под открытыми лицензиями, без ключа.

Используем для фоновой музыки в Reels: только треки с разрешённым коммерческим использованием
(CC0 / публичное достояние / CC BY). Для CC BY в подпись добавляется указание автора.
Треки не повторяются (hist["music"]). Нет сети или подходящего трека — None, ролик берёт синтезированную музыку.
"""
import json, os, random, urllib.parse, urllib.request

API = "https://api.openverse.org/v1/audio/"
UA = "DisserioAutopost/1.0 (+https://disserio.com)"
MOODS = ["upbeat", "corporate", "electronic", "inspiring", "motivational", "pop", "funk", "hip hop", "dance", "happy"]


def _get(url, timeout=30):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
    return urllib.request.urlopen(req, timeout=timeout)


def music(hist, folder, mood=None, min_sec=25):
    """→ (путь_к_файлу, подпись_автора_или_пусто) или None."""
    used = set(hist.get("music", [])[-200:])
    base = [mood] if mood else random.sample(MOODS, 3)
    qs = [f"{m} instrumental" for m in base] + base  # сначала без вокала — не мешает голосу
    for q in qs:
        params = {"q": q, "license": "cc0,pdm,by", "category": "music", "page_size": "20"}
        try:
            data = json.load(_get(API + "?" + urllib.parse.urlencode(params)))
        except Exception as e:
            print(f"[openverse] поиск «{q}»: {type(e).__name__} {str(e)[:120]}")
            continue
        res = data.get("results", [])
        def long_enough(x):
            d = x.get("duration")
            if d is None:
                return True
            return (d / 1000 if d > 1000 else d) >= min_sec  # мс или секунды
        items = [x for x in res if x.get("url") and x.get("id") not in used and long_enough(x)
                 and (x.get("filetype") or "mp3").lower()[:3] in ("mp3", "ogg", "wav", "fla")]
        if res and not items:
            print("[openverse] пример:", {k: res[0].get(k) for k in ("duration", "filetype", "license", "url")})
        print(f"[openverse] «{q}»: найдено {data.get('result_count', len(res))}, подходит {len(items)}")
        random.shuffle(items)
        for x in items[:4]:
            try:
                os.makedirs(folder, exist_ok=True)
                path = os.path.join(folder, f"ov_{x['id'][:8]}.{(x.get('filetype') or 'mp3').lower()[:3]}")
                with _get(x["url"], timeout=60) as r, open(path, "wb") as f:
                    f.write(r.read())
                if os.path.getsize(path) < 100_000:
                    continue
            except Exception as e:
                print(f"[openverse] загрузка: {type(e).__name__} {str(e)[:100]}")
                continue
            hist.setdefault("music", []).append(x["id"])
            lic = (x.get("license") or "").lower()
            credit = ""
            if lic.startswith("by"):
                credit = f'🎵 «{x.get("title", "")}» — {x.get("creator", "")} (CC {lic.upper()} {x.get("license_version", "")}, Openverse)'.replace("  ", " ")
            print(f"[openverse] музыка: «{x.get('title')}» — {x.get('creator')} [{lic}]")
            return path, credit
    return None


def bed(hist, folder, out, total, seed=None):
    """Готовит музыкальную подложку нужной длины (WAV): Openverse → иначе синтезатор music.py. → подпись автора или ''."""
    import subprocess
    r = None
    try:
        r = music(hist, folder)
    except Exception as e:
        print(f"[openverse] {e}")
    if r:
        src, credit = r
        try:
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", "3", "-i", src, "-t", f"{total:.2f}", "-af",
                            f"afade=t=in:d=0.6,afade=t=out:st={max(0.1, total - 1.5):.2f}:d=1.5,aresample=44100", "-ac", "2", out], check=True)
            return credit
        except Exception as e:
            print(f"[openverse] обработка: {e}")
    import music as M
    M.generate(out, total, seed=seed if seed is not None else random.randint(0, 10**6))
    return ""
