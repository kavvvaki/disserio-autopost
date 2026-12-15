"""Публикация в Instagram, Facebook и Threads через официальные API Meta.

Секреты (GitHub → Settings → Secrets → Actions):
  META_TOKEN       — вечный ключ страницы Facebook (EAA…)
  FB_PAGE_ID       — ID страницы Disserio
  IG_USER_ID       — ID бизнес-аккаунта Instagram
  THREADS_TOKEN    — ключ Threads (необязательно)
  THREADS_USER_ID  — ID профиля Threads (необязательно)

Картинки сначала загружаются на страницу Facebook как скрытые фото — так у них появляется
публичная ссылка, которую принимают Instagram и Threads. Ролик в Instagram загружается напрямую.
"""
import io, json, os, time, uuid, urllib.parse, urllib.request, urllib.error

VER = os.getenv("META_API_VERSION", "v27.0")
G = f"https://graph.facebook.com/{VER}"
UA = "DisserioAutopost/1.0 (+https://disserio.com)"


class MetaError(RuntimeError):
    pass


def _req(method, url, params=None, body=None, headers=None, timeout=180):
    h = {"User-Agent": UA}
    h.update(headers or {})
    data = None
    if method == "GET" and params:
        url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params)
    elif params is not None and body is None:
        data = urllib.parse.urlencode(params).encode()
        h["Content-Type"] = "application/x-www-form-urlencoded"
    elif body is not None:
        data = body
    req = urllib.request.Request(url, data=data, method=method, headers=h)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read().decode() or "{}")
    except urllib.error.HTTPError as e:
        txt = e.read().decode(errors="ignore")
        raise MetaError(f"HTTP {e.code} {url.split('?')[0]}: {txt[:400]}")


def _multipart(fields, fname, data, ctype, field="source"):
    b = uuid.uuid4().hex
    out = io.BytesIO()
    for k, v in fields.items():
        out.write(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    out.write(f"--{b}\r\nContent-Disposition: form-data; name=\"{field}\"; filename=\"{fname}\"\r\n"
              f"Content-Type: {ctype}\r\n\r\n".encode())
    out.write(data)
    out.write(f"\r\n--{b}--\r\n".encode())
    return out.getvalue(), f"multipart/form-data; boundary={b}"


def _jpeg(img):
    buf = io.BytesIO()
    img.convert("RGB").save(buf, "JPEG", quality=92, optimize=True)
    return buf.getvalue()


# ---------------------------------------------------------------- Facebook
def fb_upload_hidden(page_id, token, img):
    """Скрытое фото на странице → (photo_id, публичная ссылка на картинку)."""
    body, ct = _multipart({"published": "false", "access_token": token}, "p.jpg", _jpeg(img), "image/jpeg")
    pid = _req("POST", f"{G}/{page_id}/photos", body=body, headers={"Content-Type": ct})["id"]
    info = _req("GET", f"{G}/{pid}", {"fields": "images", "access_token": token})
    best = max(info["images"], key=lambda x: x.get("width", 0))
    return pid, best["source"]


def fb_post_album(page_id, token, photo_ids, message):
    p = {"message": message, "access_token": token}
    for i, pid in enumerate(photo_ids):
        p[f"attached_media[{i}]"] = json.dumps({"media_fbid": pid})
    return _req("POST", f"{G}/{page_id}/feed", p)


# ---------------------------------------------------------------- Instagram
def _ig_wait(cid, token, tries=40, pause=5):
    for _ in range(tries):
        st = _req("GET", f"{G}/{cid}", {"fields": "status_code,status", "access_token": token})
        code = st.get("status_code")
        if code == "FINISHED":
            return
        if code in ("ERROR", "EXPIRED"):
            raise MetaError(f"Instagram отклонил файл: {st}")
        time.sleep(pause)
    raise MetaError("Instagram слишком долго обрабатывает файл")


def _ig_publish(ig, cid, token):
    _ig_wait(cid, token)
    for attempt in range(3):
        try:
            return _req("POST", f"{G}/{ig}/media_publish", {"creation_id": cid, "access_token": token})
        except MetaError:
            if attempt == 2:
                raise
            time.sleep(10)


def ig_post(ig, token, urls, caption):
    if len(urls) == 1:
        cid = _req("POST", f"{G}/{ig}/media", {"image_url": urls[0], "caption": caption, "access_token": token})["id"]
        return _ig_publish(ig, cid, token)
    kids = []
    for u in urls[:10]:
        kids.append(_req("POST", f"{G}/{ig}/media", {"image_url": u, "is_carousel_item": "true",
                                                    "access_token": token})["id"])
    for k in kids:
        _ig_wait(k, token)
    cid = _req("POST", f"{G}/{ig}/media", {"media_type": "CAROUSEL", "children": ",".join(kids),
                                          "caption": caption, "access_token": token})["id"]
    return _ig_publish(ig, cid, token)


def ig_reel(ig, token, video_path, caption):
    """Reels: файл загружается напрямую (resumable upload), публичная ссылка не нужна."""
    r = _req("POST", f"{G}/{ig}/media", {"media_type": "REELS", "upload_type": "resumable", "caption": caption,
                                        "share_to_feed": "true", "access_token": token})
    cid = r["id"]
    uri = r.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{VER}/{cid}"
    data = open(video_path, "rb").read()
    _req("POST", uri, body=data, headers={"Authorization": f"OAuth {token}", "offset": "0",
                                          "file_size": str(len(data)), "Content-Type": "application/octet-stream"},
         timeout=600)
    return _ig_publish(ig, cid, token)


def ig_story(ig, token, url):
    cid = _req("POST", f"{G}/{ig}/media", {"image_url": url, "media_type": "STORIES", "access_token": token})["id"]
    return _ig_publish(ig, cid, token)


# ---------------------------------------------------------------- Threads
T = "https://graph.threads.net/v1.0"


def threads_post(uid, token, urls, text):
    text = text[:500]
    if len(urls) == 1:
        cid = _req("POST", f"{T}/{uid}/threads", {"media_type": "IMAGE", "image_url": urls[0], "text": text,
                                                  "access_token": token})["id"]
    else:
        kids = [_req("POST", f"{T}/{uid}/threads", {"media_type": "IMAGE", "image_url": u, "is_carousel_item": "true",
                                                    "access_token": token})["id"] for u in urls[:20]]
        time.sleep(10)
        cid = _req("POST", f"{T}/{uid}/threads", {"media_type": "CAROUSEL", "children": ",".join(kids), "text": text,
                                                  "access_token": token})["id"]
    time.sleep(15)  # Threads советует подождать перед публикацией
    return _req("POST", f"{T}/{uid}/threads_publish", {"creation_id": cid, "access_token": token})


def threads_text_post(uid, token, text):
    cid = _req("POST", f"{T}/{uid}/threads", {"media_type": "TEXT", "text": text[:500], "access_token": token})["id"]
    time.sleep(5)
    return _req("POST", f"{T}/{uid}/threads_publish", {"creation_id": cid, "access_token": token})


def threads_text(caption, lang):
    """Короткая версия подписи для Threads (лимит 500 символов)."""
    body = caption.split("\n\n#")[0]
    link = "\n\ndisserio.com"
    return (body[:480 - len(link)].rsplit(" ", 1)[0] + "…" if len(body) > 480 - len(link) else body) + link


# ---------------------------------------------------------------- ключ
def page_token():
    """META_TOKEN может быть личным ключом (User) или ключом страницы (Page).
    Если личный — сами получаем из него ключ страницы Disserio."""
    raw = os.environ["META_TOKEN"].strip().strip('"')
    page = os.getenv("FB_PAGE_ID", "").strip()
    try:
        data = _req("GET", f"{G}/me/accounts", {"fields": "id,name,access_token", "access_token": raw}).get("data", [])
        for p in data:
            if not page or p["id"] == page:
                print(f"[meta] ключ страницы получен: {p.get('name')}")
                return p["access_token"]
    except MetaError:
        pass  # это уже ключ страницы
    return raw


# ---------------------------------------------------------------- всё вместе
def publish_all(images, reel_path, caption, lang, fmt):
    token = page_token()
    page = os.getenv("FB_PAGE_ID", "").strip()
    ig = os.getenv("IG_USER_ID", "").strip()
    th_tok = os.getenv("THREADS_TOKEN", "").strip()
    th_uid = os.getenv("THREADS_USER_ID", "").strip()
    results = {}

    ids, urls = [], []
    for im in images[:10]:
        pid, url = fb_upload_hidden(page, token, im)
        ids.append(pid)
        urls.append(url)
    print(f"[meta] картинок загружено: {len(urls)}")

    def run(name, fn):
        try:
            results[name] = fn()
            print(f"[meta] {name} ✓")
        except Exception as e:  # одна площадка упала — остальные публикуем
            results[name] = f"ошибка: {e}"
            print(f"[meta] {name} ✗ {e}")

    if ig:
        run("instagram", lambda: ig_post(ig, token, urls, caption))
        if reel_path and os.getenv("IG_REELS", "1") != "0":
            run("instagram_reel", lambda: ig_reel(ig, token, reel_path, caption))
    if page and os.getenv("FB_POST", "1") != "0":
        run("facebook", lambda: fb_post_album(page, token, ids, caption))
    if th_tok and th_uid:
        run("threads", lambda: threads_post(th_uid, th_tok, urls, threads_text(caption, lang)))
    return results


def check():
    """python meta.py — проверить ключ и доступы, ничего не публикуя."""
    token = page_token()
    page = os.getenv("FB_PAGE_ID", "").strip()
    ig = os.getenv("IG_USER_ID", "").strip()
    print("Страница:", _req("GET", f"{G}/{page}", {"fields": "name", "access_token": token}))
    print("Instagram:", _req("GET", f"{G}/{ig}", {"fields": "username,followers_count", "access_token": token}))
    lim = _req("GET", f"{G}/{ig}/content_publishing_limit", {"fields": "quota_usage,config", "access_token": token})
    print("Лимит публикаций:", lim)


if __name__ == "__main__":
    check()


# ---------------------------------------------------------------- для расписания (по одной площадке)
def threads_creds():
    """Ключ Threads живёт 60 дней. Раз в день (в утреннюю смену) скрипт продлевает его и,
    если задан секрет GH_PAT, сам обновляет секрет THREADS_TOKEN в GitHub (ключ нигде не сохраняется в файлах)."""
    import subprocess
    tok = os.getenv("THREADS_TOKEN", "").strip().strip('"')
    if not tok:
        return None, None
    if os.getenv("THREADS_REFRESH") == "1" and os.getenv("GH_TOKEN"):
        try:
            r = _req("GET", "https://graph.threads.net/refresh_access_token",
                     {"grant_type": "th_refresh_token", "access_token": tok})
            new = r.get("access_token")
            if new and new != tok:
                subprocess.run(["gh", "secret", "set", "THREADS_TOKEN", "--repo", os.environ["GITHUB_REPOSITORY"]],
                               input=new, text=True, check=True, capture_output=True)
                tok = new
            print("[threads] ключ продлён на 60 дней")
        except Exception as e:
            print("[threads] продлить ключ не удалось:", str(e)[:150])
    uid = os.getenv("THREADS_USER_ID", "").strip()
    if not uid:
        uid = _req("GET", f"{T}/me", {"fields": "id,username", "access_token": tok})["id"]
    return tok, uid


class Meta:
    def __init__(self):
        self.token = page_token() if os.getenv("META_TOKEN") else None
        self.page = os.getenv("FB_PAGE_ID", "").strip()
        self.ig = os.getenv("IG_USER_ID", "").strip()
        self._th = None

    def upload(self, images):
        ids, urls = [], []
        for im in images[:10]:
            pid, url = fb_upload_hidden(self.page, self.token, im)
            ids.append(pid)
            urls.append(url)
        return ids, urls

    def ig_post(self, images, caption):
        _, urls = self.upload(images)
        return ig_post(self.ig, self.token, urls, caption)

    def ig_reel(self, path, caption):
        return ig_reel(self.ig, self.token, path, caption)

    def ig_story(self, image):
        _, urls = self.upload([image])
        return ig_story(self.ig, self.token, urls[0])

    def fb_post(self, images, text):
        ids, _ = self.upload(images)
        return fb_post_album(self.page, self.token, ids, text)

    def threads(self, text, images=None):
        if self._th is None:
            self._th = threads_creds()
        tok, uid = self._th
        if not tok:
            raise MetaError("Threads не подключён (нет THREADS_TOKEN)")
        if images and self.token and self.page:
            try:
                _, urls = self.upload(images)
                return threads_post(uid, tok, urls, text)
            except Exception as e:  # не вышло с картинкой — публикуем текстом
                print("[threads] картинка не загрузилась, публикую текст:", str(e)[:150])
        return threads_text_post(uid, tok, text)
