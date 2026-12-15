"""Отправка в Telegram через Bot API (только стандартная библиотека)."""
import io, json, os, uuid, urllib.request

API = "https://api.telegram.org/bot{token}/{method}"


def _multipart(fields, files):
    b = uuid.uuid4().hex
    out = io.BytesIO()
    for k, v in fields.items():
        out.write(f"--{b}\r\nContent-Disposition: form-data; name=\"{k}\"\r\n\r\n{v}\r\n".encode())
    for name, f in files.items():
        fname, data = f[0], f[1]
        ctype = f[2] if len(f) > 2 else "image/jpeg"
        out.write(f"--{b}\r\nContent-Disposition: form-data; name=\"{name}\"; filename=\"{fname}\"\r\n"
                  f"Content-Type: {ctype}\r\n\r\n".encode())
        out.write(data)
        out.write(b"\r\n")
    out.write(f"--{b}--\r\n".encode())
    return out.getvalue(), f"multipart/form-data; boundary={b}"


def call(method, fields=None, files=None):
    token = os.environ["TELEGRAM_BOT_TOKEN"].strip()
    url = API.format(token=token, method=method)
    if files:
        body, ctype = _multipart(fields or {}, files)
    else:
        body, ctype = json.dumps(fields or {}).encode(), "application/json"
    req = urllib.request.Request(url, data=body, headers={"Content-Type": ctype}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            res = json.loads(r.read().decode())
    except urllib.error.HTTPError as e:
        res = json.loads(e.read().decode() or "{}")
    if res.get("error_code") == 404:
        raise RuntimeError("Telegram: неверный TELEGRAM_BOT_TOKEN — вставьте токен заново (только сам токен)")
    if not res.get("ok"):
        raise RuntimeError(f"Telegram {method}: {res}")
    return res["result"]


def jpeg(img):
    buf = io.BytesIO()
    img.save(buf, "JPEG", quality=90, optimize=True)
    return buf.getvalue()


def buttons(lang):
    site = "🌐 Сайт и расчёт" if lang == "ru" else "🌐 Сайт және есептеу"
    return {"inline_keyboard": [
        [{"text": site, "url": "https://disserio.com/" + ("" if lang == "ru" else "kk/")}],
        [{"text": "💬 WhatsApp", "url": "https://wa.me/77766202909"},
         {"text": "✈️ Telegram", "url": "https://t.me/soavtorpro"}],
    ]}


def send_photo(chat, img, caption, lang):
    return call("sendPhoto", {"chat_id": chat, "caption": caption, "parse_mode": "HTML",
                              "reply_markup": json.dumps(buttons(lang))}, {"photo": ("post.jpg", jpeg(img))})


def send_album(chat, images, caption):
    media, files = [], {}
    for i, img in enumerate(images):
        files[f"p{i}"] = (f"p{i}.jpg", jpeg(img))
        m = {"type": "photo", "media": f"attach://p{i}"}
        if i == 0:
            m.update({"caption": caption, "parse_mode": "HTML"})
        media.append(m)
    return call("sendMediaGroup", {"chat_id": chat, "media": json.dumps(media)}, files)


def send_poll(chat, question, options):
    return call("sendPoll", {"chat_id": chat, "question": question, "options": [{"text": o} for o in options], "is_anonymous": True})


def send_video(chat, path, caption=""):
    with open(path, "rb") as fh:
        data = fh.read()
    return call("sendVideo", {"chat_id": chat, "caption": caption[:1000], "supports_streaming": "true"},
                {"video": (os.path.basename(path), data, "video/mp4")})


def send_message(chat, text):
    return call("sendMessage", {"chat_id": chat, "text": text[:4000], "disable_web_page_preview": True})
