"""Личный Instagram владельца (zhomartakh): каждый день рилс, карусель и три истории по плану plan.py.

Разрешение владельца: 29.12.2026, бессрочно. Ключ один на всех, META_TOKEN; нужная страница ищется по имени аккаунта.
Пока аккаунт не подключён к странице Facebook, скрипт тихо выходит. Когда появится, первый рилс уходит сразу.
Повторов нет: счётчик в state.json плюс сверка с последними публикациями аккаунта.

python3 publish.py check   — подключён ли аккаунт (пишет connected и due в GITHUB_OUTPUT)
python3 publish.py run     — собрать и опубликовать то, чему пришло время
python3 publish.py dry N   — собрать день N, ничего не публикуя
"""
import datetime, json, os, sys, time
H = os.path.dirname(os.path.abspath(__file__)); sys.path[:0] = [H, os.path.dirname(H)]
import meta, plan
NAME = "zhomartakh"; STATE = os.getenv("ZH_STATE", H + "/media/state.json"); OUT = os.getenv("ZH_OUT", "/tmp/zhout")
AT = {"story": [(4, 40), (9, 40), (15, 30)], "post": [(7, 10)], "reel": [(14, 7)]}  # время UTC, раньше которого не публикуем; Астана = +5

def load():
    try: return json.load(open(STATE, encoding="utf-8"))
    except FileNotFoundError: return {}
def save(s): json.dump(s, open(STATE, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
now = lambda: datetime.datetime.now(datetime.timezone.utc)

def account():
    raw = os.environ["META_TOKEN"].strip().strip('"')
    for p in meta._req("GET", f"{meta.G}/me/accounts", {"fields": "id,access_token,instagram_business_account{id,username}", "limit": 100, "access_token": raw}).get("data", []):
        ig = p.get("instagram_business_account") or {}
        if ig.get("username", "").lower() == NAME: return p["id"], p["access_token"], ig["id"]
    return None

def due(s, t):
    """Что пора публиковать. В самый первый раз рилс уходит без ожидания часа."""
    if s.get("pause"): return []
    day = t.date().isoformat(); r = []
    if not s.get("reel"): return ["reel"]
    for k, T in AT.items():
        x = s.get(k, {}); done = x.get("today", 1) if x.get("day") == day else 0
        if day > s["start"] and done < sum((t.hour, t.minute) >= q for q in T): r.append(k)
    return r

def already(ig, tok, cap):
    """Публикация уже есть в аккаунте? Тогда прошлый запуск упал после отправки."""
    key = lambda c: (c or "").strip()[:150]
    return any(key(m.get("caption")) == key(cap) for m in meta._req("GET", f"{meta.G}/{ig}/media", {"fields": "caption", "limit": 12, "access_token": tok}).get("data", []))

def container(ig, tok, ai, **f):
    if ai: f["is_ai_generated"] = "true"
    return meta._req("POST", f"{meta.G}/{ig}/media", dict(f, access_token=tok))

def send(slot, files, cap, cover, x, acc):
    page, tok, ig = acc; ai = x["kind"] != "tx"  # метка «создано с ИИ»: в кадре реалистичные изображения
    if slot == "reel":
        r = container(ig, tok, ai, media_type="REELS", upload_type="resumable", caption=cap, share_to_feed="true", thumb_offset=int(cover * 1000)); cid = r["id"]; data = open(files[0], "rb").read()
        meta._req("POST", r.get("uri") or f"https://rupload.facebook.com/ig-api-upload/{meta.VER}/{cid}", body=data, headers={"Authorization": f"OAuth {tok}", "offset": "0", "file_size": str(len(data)), "Content-Type": "application/octet-stream"}, timeout=600)
        meta._ig_wait(cid, tok, tries=90)
    else:
        from PIL import Image
        urls = [meta.fb_upload_hidden(page, tok, Image.open(f))[1] for f in files]
        if slot == "story": cid = container(ig, tok, ai, image_url=urls[0], media_type="STORIES")["id"]
        else:
            kids = [container(ig, tok, False, image_url=u, is_carousel_item="true")["id"] for u in urls]
            for k in kids: meta._ig_wait(k, tok)
            cid = container(ig, tok, ai, media_type="CAROUSEL", children=",".join(kids), caption=cap)["id"]
    return meta._ig_publish(ig, cid, tok)["id"]

def run():
    from make import make
    acc = account(); s = load(); bad = 0
    if not acc: return print("Аккаунт", NAME, "ещё не подключён к странице Facebook")
    for slot in due(s, now()):
        n = s.get(slot, {}).get("n", 0)
        try:
            files, cap, cover, x = make(slot, n, OUT)
            mid = "было" if slot != "story" and already(acc[2], acc[1], cap) else send(slot, files, cap, cover, x, acc)
        except Exception as e: bad += 1; print("ОШИБКА", slot, n, str(e)[:500]); continue
        day = now().date().isoformat(); s.setdefault("start", day); s[slot] = {"n": n + 1, "day": day, "today": (s.get(slot, {}).get("today", 0) if s.get(slot, {}).get("day") == day else 0) + 1, "id": mid, "what": f"{x['kind']}/{x['id']}/{x['lang']}"}; save(s); print("опубликовано", slot, n, s[slot]); time.sleep(5)
    if bad: sys.exit(1)

def out(**k):
    for a, b in k.items():
        print(a, "=", b)
        if os.getenv("GITHUB_OUTPUT"): open(os.environ["GITHUB_OUTPUT"], "a").write(f"{a}={b}\n")

if __name__ == "__main__":
    c = sys.argv[1]
    if c == "check": a = account(); d = due(load(), now()); out(connected="yes" if a else "no", due=",".join(d) if a else "")
    elif c == "run": run()
    elif c == "dry":
        from make import make
        for k in AT: f, cap, _, x = make(k, int(sys.argv[2]), OUT); print(k, f, cap, sep="\n", end="\n\n")
