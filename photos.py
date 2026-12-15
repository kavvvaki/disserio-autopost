"""Фото для фона постов. Цепочка: Pexels (реальные фото) → ИИ-картинка Gemini → ИИ-картинка Pollinations.
Если ничего не вышло — возвращает None, и шаблон рисуется без фото.

Секреты: PIXABAY_API_KEY (https://pixabay.com/api/docs/) или PEXELS_API_KEY, GEMINI_API_KEY (уже есть).
"""
import base64, urllib.error, hashlib, json, os, random, urllib.parse, urllib.request, urllib.error

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.join(HERE, "out", "photos")
UA = "Mozilla/5.0 (compatible; DisserioAutopost/1.0; +https://disserio.com)"


def _get(url, headers=None, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": UA, **(headers or {})})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def _save(data, tag):
    os.makedirs(CACHE, exist_ok=True)
    p = os.path.join(CACHE, hashlib.md5(data[:2048]).hexdigest()[:10] + f"_{tag}.jpg")
    open(p, "wb").write(data)
    return p


def _ok_image(data):
    return data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n" or data[:4] == b"RIFF"


def pexels(query, orientation="portrait", used=()):
    key = os.getenv("PEXELS_API_KEY", "").strip()
    if not key or not query:
        return None
    q = urllib.parse.urlencode({"query": query, "orientation": orientation, "per_page": 30, "size": "large"})
    d = json.loads(_get(f"https://api.pexels.com/v1/search?{q}", {"Authorization": key}))
    photos = [p for p in d.get("photos", []) if str(p["id"]) not in used]
    if not photos:
        return None
    p = random.choice(photos[:15])
    data = _get(p["src"].get("large2x") or p["src"]["original"])
    return (_save(data, "px"), f"pexels:{p['id']}") if _ok_image(data) else None


def pixabay(query, orientation="portrait", used=()):
    key = os.getenv("PIXABAY_API_KEY", "").strip()
    if not key or not query:
        return None
    q = urllib.parse.urlencode({"key": key, "q": query, "image_type": "photo", "safesearch": "true", "per_page": 40,
                                "orientation": "vertical" if orientation == "portrait" else "horizontal", "min_width": 1080})
    d = json.loads(_get(f"https://pixabay.com/api/?{q}"))
    hits = [h for h in d.get("hits", []) if f"pb{h['id']}" not in used]
    if not hits:
        return None
    h = random.choice(hits[:15])
    data = _get(h.get("largeImageURL") or h["webformatURL"])
    return (_save(data, "pb"), f"pexels:pb{h['id']}") if _ok_image(data) else None


def gemini_image(prompt, w=1080, h=1350):
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key or not prompt:
        return None
    # модели меняются — берём лучшие доступные (тот же порядок, что у ИИ-постеров)
    import aiposter
    names = ["models/" + m for m in aiposter._models(key)]
    ar = "9:16" if h / w > 1.6 else "4:5" if h > w else "1:1"
    for name in names[:3]:
        for cfg in ({"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": ar}}, {"responseModalities": ["IMAGE"]}):
            try:
                body = json.dumps({"contents": [{"parts": [{"text": prompt}]}], "generationConfig": cfg}).encode()
                req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/{name}:generateContent?key={key}",
                                             data=body, headers={"Content-Type": "application/json", "User-Agent": UA})
                with urllib.request.urlopen(req, timeout=150) as r:
                    d = json.loads(r.read())
                for part in d["candidates"][0]["content"]["parts"]:
                    if "inlineData" in part:
                        data = base64.b64decode(part["inlineData"]["data"])
                        if _ok_image(data):
                            return _save(data, "gm"), f"gemini:{name}"
                break
            except urllib.error.HTTPError as e:
                print(f"[photo] gemini {name}: HTTP {e.code} {e.read().decode(errors='ignore')[:150]}")
                if e.code != 400:
                    break
            except Exception as e:
                print(f"[photo] gemini {name}: {str(e)[:150]}")
                break
    return None


def cloudflare(prompt, w, h):
    """Cloudflare Workers AI (бесплатный дневной лимит, без водяного знака)."""
    if not prompt or not os.getenv("CF_AI_TOKEN", "").strip():
        return None
    import aiposter as AP
    data = AP._cloudflare(os.getenv("CF_BG_MODEL", "flux-2-klein-9b"), prompt, "story" if h > w * 1.4 else "post")
    return (_save(data, "cf"), "cloudflare") if _ok_image(data) else None


def pollinations(prompt, w, h):
    if not prompt:
        return None
    key = os.getenv("POLLINATIONS_KEY", "").strip()
    if not key:   # без ключа Pollinations ставит водяной знак pollinations.ai — не используем
        return None
    if key:   # ключ с ежедневными бесплатными баллами — модель лучше и без очереди
        url = (f"https://gen.pollinations.ai/image/{urllib.parse.quote(prompt[:1500])}"
               f"?width={w}&height={h}&nologo=true&model={os.getenv('POLLINATIONS_BG_MODEL', 'zimage')}&seed=-1&key={key}")
    else:
        url = (f"https://image.pollinations.ai/prompt/{urllib.parse.quote(prompt)}"
               f"?width={w}&height={h}&nologo=true&model=flux&seed={random.randint(1, 10**6)}")
    data = _get(url, timeout=150)
    return (_save(data, "pl"), "pollinations") if _ok_image(data) else None


STYLE = (", editorial photography, soft natural light, shallow depth of field, muted teal and warm orange tones, "
         "premium minimal aesthetic, no text, no letters, no watermark")


def get(photo_query=None, image_prompt=None, w=1080, h=1350, prefer="photo", used=(), suffix=None):
    """Возвращает (путь к файлу, источник) или (None, None)."""
    orient = "portrait" if h >= w else "landscape"
    if os.getenv("TEST_PHOTO"):  # только для локальной проверки шаблонов
        return os.getenv("TEST_PHOTO"), "test"
    STYLE = suffix or globals()["STYLE"]
    chain = []
    if prefer == "ai":
        chain = [lambda: cloudflare((image_prompt or photo_query) + STYLE, w, h),
                 lambda: gemini_image((image_prompt or photo_query) + STYLE, w, h),
                 lambda: pollinations((image_prompt or photo_query) + STYLE, w, h),
                 lambda: pexels(photo_query, orient, used),
                 lambda: pixabay(photo_query, orient, used)]
    else:
        chain = [lambda: pexels(photo_query, orient, used),
                 lambda: pixabay(photo_query, orient, used),
                 lambda: cloudflare((image_prompt or photo_query or "") + STYLE, w, h),
                 lambda: gemini_image((image_prompt or photo_query or "") + STYLE, w, h),
                 lambda: pollinations((image_prompt or photo_query or "") + STYLE, w, h)]
    for fn in chain:
        try:
            r = fn()
            if r:
                print(f"[photo] {r[1]}")
                return r
        except Exception as e:
            print(f"[photo] {type(e).__name__}: {str(e)[:150]}")
    print("[photo] фото не найдено — шаблон без фото")
    return None, None


def pixabay_video(query, used=(), min_dur=4):
    """Стоковое видео Pixabay (тот же ключ PIXABAY_API_KEY). Берём 4K/Full HD — потом кадрируем в 9:16 без потери чёткости."""
    key = os.getenv("PIXABAY_API_KEY", "").strip()
    if not key or not query:
        return None
    q = urllib.parse.urlencode({"key": key, "q": query, "safesearch": "true", "per_page": 30, "video_type": "film"})
    d = json.loads(_get(f"https://pixabay.com/api/videos/?{q}"))
    hits = [h for h in d.get("hits", []) if f"pv{h['id']}" not in used and h.get("duration", 0) >= min_dur]
    if not hits:
        return None
    random.shuffle(hits)
    for h in hits[:6]:
        vs = h.get("videos", {})
        best = None
        for k in ("large", "medium"):
            v = vs.get(k) or {}
            if v.get("url") and v.get("height", 0) >= 1080:
                best = v
                break
        if not best:
            continue
        data = _get(best["url"], timeout=180)
        if len(data) > 200_000:
            os.makedirs(CACHE, exist_ok=True)
            p = os.path.join(CACHE, f"pv{h['id']}.mp4")
            open(p, "wb").write(data)
            print(f"[video] pixabay {h['id']} {best.get('width')}x{best.get('height')}")
            return p, f"pv{h['id']}"
    return None
