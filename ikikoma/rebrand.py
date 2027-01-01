"""Переделка соцсетей под IKIKOMA там, где это умеет официальный API.
Меняет страницу Facebook: фото, описание, сайт, имя. Instagram и Threads
через API профиль не меняют — программа честно об этом пишет."""
import json, os, sys, urllib.parse, urllib.request

VER = os.getenv("META_API_VERSION", "v27.0")
G = f"https://graph.facebook.com/{VER}"
TOKEN = os.getenv("META_TOKEN", "").strip()
PAGE = os.getenv("FB_PAGE_ID", "").strip()
IG = os.getenv("IG_USER_ID", "").strip()
APPLY = os.getenv("APPLY", "") == "1"
HERE = os.path.dirname(os.path.abspath(__file__))

NAME = "IKIKOMA"
ABOUT = ("IKIKOMA — manga that moves. Our own series in a living version: panels with motion, "
         "rain and sound, and a one-tap switch back to the still pages. The first chapter of "
         "every series is free. Art made with AI.")
SITE = "https://ikikoma.com/en"


def api(path, params=None, post=False, token=None):
    p = dict(params or {}); p["access_token"] = token or TOKEN
    url = f"{G}/{path}"
    if post:
        r = urllib.request.urlopen(url, urllib.parse.urlencode(p).encode(), timeout=60)
    else:
        r = urllib.request.urlopen(url + "?" + urllib.parse.urlencode(p), timeout=60)
    return json.loads(r.read().decode())


def page_token():
    """Токен самой страницы: смена профиля работает только им."""
    for acc in api("me/accounts", {"fields": "id,name,access_token"}).get("data", []):
        if acc["id"] == PAGE:
            return acc["access_token"], acc["name"]
    return None, None


def upload_picture(tok):
    """Фото профиля страницы: Graph берёт файл как multipart."""
    import uuid
    path = os.path.join(HERE, "brand", "avatar-dark.png")
    b = open(path, "rb").read()
    bound = uuid.uuid4().hex
    body = b"".join([
        f"--{bound}\r\nContent-Disposition: form-data; name=\"access_token\"\r\n\r\n{tok}\r\n".encode(),
        f"--{bound}\r\nContent-Disposition: form-data; name=\"source\"; filename=\"avatar.png\"\r\n"
        f"Content-Type: image/png\r\n\r\n".encode(), b, f"\r\n--{bound}--\r\n".encode()])
    req = urllib.request.Request(f"{G}/{PAGE}/picture", body,
                                 {"Content-Type": f"multipart/form-data; boundary={bound}"})
    return json.loads(urllib.request.urlopen(req, timeout=120).read().decode())


def main():
    if not TOKEN or not PAGE:
        print("нет META_TOKEN или FB_PAGE_ID"); return 1
    tok, old = page_token()
    if not tok:
        print(f"страница {PAGE} не найдена среди доступных"); return 1
    print(f"страница сейчас: {old}")
    cur = api(PAGE, {"fields": "name,about,website,link,username"}, token=tok)
    print("было:", json.dumps(cur, ensure_ascii=False))
    if not APPLY:
        print("проверка без изменений; чтобы применить, запустите с APPLY=1"); return 0
    for what, params in (("описание и сайт", {"about": ABOUT, "website": SITE}), ("имя", {"name": NAME})):
        try:
            print(what, "→", api(PAGE, params, post=True, token=tok))
        except Exception as e:
            body = e.read().decode()[:400] if hasattr(e, "read") else str(e)
            print(what, "не вышло:", body)
    try:
        print("фото профиля →", upload_picture(tok))
    except Exception as e:
        body = e.read().decode()[:400] if hasattr(e, "read") else str(e)
        print("фото профиля не вышло:", body)
    print("стало:", json.dumps(api(PAGE, {"fields": "name,about,website,link"}, token=tok), ensure_ascii=False))
    if IG:
        print("Instagram: имя, описание и фото профиля через Graph API не меняются — только в приложении")
    return 0


if __name__ == "__main__":
    sys.exit(main())
