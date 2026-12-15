"""Задания расписания: у каждой площадки свой контент.
tg — Telegram, ig_post — пост/карусель Instagram, ig_reel — Reels, ig_story — сторис,
fb — Facebook, threads — Threads."""
import datetime, html, os, random, re, time
from PIL import Image
import content as C
import design as D
import design_photo as P
import ds
import photos
import premium as PR
import poster as PO
import strategy as S
import aiposter as AP
import bank as BK
import creative as CR
from ai import generate_json

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")


class Ctx:
    def __init__(self, hist, renderer, dry):
        self.hist, self.r, self.dry = hist, renderer, dry
        self._meta = None
        self.n = 0
        self.bank = None
        os.makedirs(OUT, exist_ok=True)

    @property
    def meta(self):
        if self._meta is None:
            import meta
            self._meta = meta.Meta()
        return self._meta

    def shoot(self, page, w, h, name):
        self.n += 1
        p = os.path.join(OUT, f"{self.n:02d}_{name}.jpg")
        self.r.shot(page, w, h, p)
        return Image.open(p).convert("RGB")

    def count(self, task):
        return sum(1 for x in self.hist.get("log", []) if x.get("task") == task)

    def photo(self, d, w, h, prefer="photo", query_key="photo_query", suffix=None):
        used = set(self.hist.get("photos", [])[-300:])
        path, src = photos.get(d.get(query_key), d.get("image_prompt"), w, h, prefer, used, suffix)
        if src and src.startswith("pexels:"):
            self.hist.setdefault("photos", []).append(src.split(":", 1)[1])
        return path

    def pm_hist(self):
        return [x.get("style") for x in self.hist.get("log", []) if x.get("style") in PR.REG]

    def issue(self):
        return sum(1 for x in self.hist.get("log", []) if x.get("task") in ("ig_post", "fb", "threads", "ig_story")) + 1

    def look(self, fmt=None, kind="post"):
        lk = PO.pick(self.hist.get("log", []), fmt)
        if kind == "story" and lk["layout"] in ("callout", "giant", "editorial"):
            lk["layout"] = random.choice(["top", "bottom", "left", "right", "quote"])
        return lk

    def pm_photo(self, style, d, w, h):
        """Картинка под стиль: 3D-рендер от ИИ, фото со стока или без картинки."""
        need, suffix = PR.needs(style)
        if need == "ai3d":
            return self.photo(d, w, h, prefer="ai", suffix=suffix)
        if need == "photo" or random.random() < 0.35:
            return self.photo(d, w, h, prefer="ai" if random.random() < 0.4 else "photo", suffix=suffix)
        return None

    def shoot_pm(self, style, kind, d, lang, w, h, v, photo, page=1, total=1, name="x", offer=None):
        """Премиальный шаблон; если текст не влез — другая компоновка, потом другой стиль."""
        if d.get("h"):
            d = dict(d, h=re.sub(r"^\s*\d+[.)]\s*", "", d["h"]))
        img = None
        for attempt, st in enumerate([style, style, "swiss", "kinetic"]):
            img = self.shoot(PR.render(st, kind, d, lang, w, h, v=v + attempt, photo=photo if attempt < 2 else None, page=page,
                                       total=total, issue=self.issue(), offer=offer), w, h, name)
            if not getattr(self.r, "last_overflow", 0):
                return img
            print(f"[qa] {name}/{st}: текст не помещается, пробую другую компоновку")
        return img

    def po_photo(self, look, d, w, h):
        """ИИ-картинка-метафора под композицию и палитру; запасной вариант — фото со стока."""
        scene = d.get("scene") or d.get("image_prompt") or d.get("photo_query") or "a stack of books and a laptop"
        prompt = PO.img_prompt(scene, look["layout"], look["pal"], look.get("render", 0))
        ph = self.photo({"image_prompt": prompt, "photo_query": d.get("photo_query")}, w, h, prefer="ai", suffix=" ")
        d.pop("_cutout", None)
        if ph and look["layout"] == "giant" and "_pb" not in os.path.basename(ph):
            import cutout
            d["_cutout"] = cutout.cut(ph)
        return ph

    def shoot_po(self, look, kind, d, lang, w, h, photo, page=1, total=1, name="x", offer=None, v=0):
        """Постер; если текст не влез — пробуем более просторные композиции."""
        if d.get("h"):
            d = dict(d, h=re.sub(r"^\s*\d+[.)]\s*", "", d["h"]))
        img = None
        for lay in [look["layout"], "bottom", "top"]:
            lk = dict(look, layout=lay)
            img = self.shoot(PO.render(lk, kind, d, lang, w, h, photo=photo, page=page, total=total, issue=self.issue(),
                                       offer=offer, v=v), w, h, name)
            if not getattr(self.r, "last_overflow", 0):
                return img
            print(f"[qa] {name}/{lay}: текст не помещается, пробую другую композицию")
        return img

    def ai_poster(self, d, offer, lang, kind, name):
        """Постер целиком от нейросети (aiposter.py). (Image, meta) или (None, {})."""
        if self.bank:            # готовый постер из банка (Kaggle, Qwen-Image) — без новых генераций
            b, self.bank = self.bank, None
            return Image.open(b["path"]).convert("RGB"), {"aiposter": b["style"], "bank": b["id"], "bank_mode": b.get("mode")}
        self.n += 1
        p = os.path.join(OUT, f"{self.n:02d}_{name}_ai.jpg")
        try:
            img, meta = AP.make(self.hist, d, offer, lang, kind, p, renderer=self.r)
        except Exception as e:
            img, meta = None, f"{type(e).__name__}: {str(e)[:150]}"
        if img is None:
            print(f"[aiposter] не вышло: {meta} — используем дизайн-движок")
            return None, {}
        return img, meta

    def styles_hist(self):
        return [x.get("style") for x in self.hist.get("log", []) if x.get("style") in ds.STYLES]

    def shoot_ds(self, style, kind, d, lang, w, h, v, photo, page=0, total=0, name="x"):
        """Рисует слайд; если текст не влез даже после уменьшения — пробует другую композицию."""
        issue = len(self.hist.get("log", [])) + 1
        if d.get("h"):
            d = dict(d, h=re.sub(r"^\s*\d+[.)]\s*", "", d["h"]))
        for attempt in range(3):
            img = self.shoot(ds.STYLES[style](kind, d, lang, w, h, v=v + attempt, photo=photo, page=page, total=total, issue=issue), w, h, name)
            if not getattr(self.r, "last_overflow", 0):
                return img
            print(f"[qa] {name}: текст не помещается, пробую другую композицию")
        return img

    def log(self, task, lang, ai, **kw):
        self.hist.setdefault("log", []).append({"at": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="minutes"),
                                                "task": task, "lang": lang, "ai": ai, **kw})


def new_topic(ctx, category):
    """Новая тема от ИИ под рубрику и сезон, без повторов за всю историю."""
    used = ctx.hist.setdefault("topics", [])
    month = datetime.date.today().month
    d, _ = generate_json(C.SYSTEM, C.prompt_topic(category, used, C.SEASON[month]),
                         lambda x: (len(x["topic"].strip()) > 10 and x["topic"].strip() not in used) or (_ for _ in ()).throw(ValueError("повтор")))
    topic = d["topic"].strip() if d else C.pick_topic(ctx.hist)
    used.append(topic)
    return topic


def tags(ai_tags, lang, n=18):
    out, seen = [], set()
    for t in list(ai_tags or []) + C.BASE_TAGS[lang]:
        t = str(t).lstrip("#").replace(" ", "").strip()
        if t and t.lower() not in seen:
            seen.add(t.lower())
            out.append("#" + t)
    return " ".join(out[:n])


def ig_caption(d, lang):
    return (d["caption"].strip() + C.CTA["ig"][lang] + "\n\n" + tags(d.get("hashtags"), lang))[:2150]


# ------------------------------------------------------------------ Telegram
def t_tg(ctx, lang):
    import post
    import telegram as T
    now = datetime.datetime.now(datetime.timezone.utc)
    fmt = os.getenv("POST_FORMAT") or C.WEEK[lang][now.weekday()]
    chat = os.getenv("TELEGRAM_CHANNEL", "@disserio")
    if fmt == "poll":
        q, opts = random.choice(C.POLLS[lang])
        if not ctx.dry:
            T.send_poll(chat, q, opts)
        ctx.log("tg", lang, "—", format="poll")
        return
    c = post.make_content(fmt, lang, ctx.hist)
    d = dict(c["d"])
    style = ds.pick_style(d.get("title", "") + " " + c["extra"].get("topic", ""), ctx.styles_hist(), "ad" if fmt == "service" and random.random() < 0.4 else None)
    v = random.randint(0, 5)
    ph = ctx.photo({"photo_query": "student books desk", "image_prompt": "stack of books, laptop and graduation cap on a desk"}, 1080, 1350,
                   prefer="ai" if random.random() < 0.5 else "photo")
    if fmt == "carousel":
        slides = d["slides"][:6]
        total = len(slides) + 2
        images = [ctx.shoot_ds(style, "cover", d, lang, 1080, 1350, v, ph, 1, total, f"tg_{lang}")]
        images += [ctx.shoot_ds(style, "slide", s_, lang, 1080, 1350, v, None, i + 2, total, f"tg_{lang}") for i, s_ in enumerate(slides)]
        images.append(ctx.shoot_ds(style, "final", d, lang, 1080, 1350, v + 1, ph, total, total, f"tg_{lang}"))
    else:
        d.setdefault("sub", (d.get("bullets") or [""])[0])
        images = [ctx.shoot_ds(style, "single", d, lang, 1080, 1350, v, ph, name=f"tg_{lang}")]
    cap = post.caption(d["caption"], d.get("hashtags"), lang, with_links=(fmt == "carousel"))
    if not ctx.dry:
        T.send_album(chat, images, cap) if len(images) > 1 else T.send_photo(chat, images[0], cap, lang)
    ctx.log("tg", lang, c["ai"], format=fmt, style=style, **c["extra"])


# ------------------------------------------------------------------ v7: стратегия + премиальные стили
def month_ctx():
    return S.MONTH_CONTEXT[datetime.date.today().month]


def fallback_post(lang):
    fb = C.FALLBACK_CAROUSEL[lang]
    return {"service": "kursovaya", "kicker": "Disserio", "title": fb["title"], "sub": "", "slides": fb["slides"],
            "caption": fb["caption"], "hashtags": fb["hashtags"], "photo_query": "student desk books",
            "image_prompt": "stack of books and laptop on a desk", "offer": {}}


# ------------------------------------------------------------------ Instagram: пост / карусель
def t_ig_post(ctx, lang):
    ctx.bank = BK.take(ctx.hist, "ig_post", lang)
    if ctx.bank:
        d, ai, carousel = ctx.bank["d"], ctx.bank["ai"], False
        fmt, hook = ctx.bank["meta"].get("format"), ctx.bank["meta"].get("hook")
    else:
        fmt, hook = S.pick_format(ctx.hist), S.pick_hook(ctx.hist)
        carousel = fmt not in ("price",) and ctx.count("ig_post") % 3 != 2  # 2 из 3 — карусели
        d, ai = generate_json(C.SYSTEM, S.prompt_post(fmt, hook, lang, carousel, ctx.hist, month_ctx()), S.v_post(ctx.hist, carousel))
    if not d:
        d, carousel = fallback_post(lang), True
    offer = S.offer_of(d, lang)
    look = ctx.look(fmt)
    aimg, ameta = ctx.ai_poster(d, offer, lang, "post", f"ig_{lang}")
    if aimg is not None and carousel and ctx.count("ig_post") % 3 != 0:
        carousel = False            # с ИИ-постером чаще одиночный пост: 2 из 3
    ph = None if (aimg is not None and not carousel) else ctx.po_photo(look, d, 1080, 1350)
    v = random.randint(0, 5)
    if aimg is not None and not carousel:
        images = [aimg]
    elif carousel:
        slides = d["slides"][:5]
        total = len(slides) + 2
        images = [aimg if aimg is not None else ctx.shoot_po(look, "cover", d, lang, 1080, 1350, ph, 1, total, f"ig_{lang}", offer, v)]
        images += [ctx.shoot_po(look, "slide", dict(sl, kicker=d.get("kicker")), lang, 1080, 1350, ph, i + 2, total, f"ig_{lang}", offer, v + i)
                   for i, sl in enumerate(slides)]
        images.append(ctx.shoot_po(look, "final", dict(d), lang, 1080, 1350, ph, total, total, f"ig_{lang}", offer, v))
    else:
        images = [ctx.shoot_po(look, "single", d, lang, 1080, 1350, ph, name=f"ig_{lang}", offer=offer, v=v)]
    style = f'poster:{look["layout"]}' 
    cap = ig_caption(d, lang)
    if not ctx.dry:
        ctx.meta.ig_post(images, cap)
    else:
        print("---- IG caption ----\n" + cap)
    S.remember(ctx.hist, d)
    ctx.log("ig_post", lang, ai, format=fmt, hook=hook, service=offer["slug"], style=style, title=d.get("title"),
            kind="carousel" if carousel else "single", poster=look, **ameta)


# ------------------------------------------------------------------ Instagram: Reels
def reel_bg(ctx, d, i, look):
    """Фон сцены: стоковое видео → ИИ-картинка → фото → цвет."""
    qs = (d.get("photo_queries") or ["student desk laptop"])
    q = qs[i % len(qs)]
    used = set(ctx.hist.get("videos", [])[-300:])
    try:
        r = photos.pixabay_video(q, used)
        if r:
            ctx.hist.setdefault("videos", []).append(r[1])
            return ("video", r[0])
    except Exception as e:
        print(f"[video] {type(e).__name__}: {str(e)[:120]}")
    ph = ctx.photo({"photo_query": q, "image_prompt": f"{q}, cinematic vertical shot, photorealistic"}, 1080, 1920)
    return ("image", ph) if ph else ("color", PO.PAL[look["pal"]]["bg"])


def t_ig_reel(ctx, lang):
    import reel3
    fmt, hook = S.pick_format(ctx.hist, "reel"), S.pick_hook(ctx.hist)
    d, ai = generate_json(C.SYSTEM, S.prompt_reel(fmt, hook, lang, ctx.hist, month_ctx()), S.v_reel(ctx.hist))
    if not d:
        fb = C.FALLBACK_CAROUSEL[lang]
        d = {"service": "kursovaya", "hook": fb["title"], "frames": [s_["h"] for s_ in fb["slides"][:4]], "caption": fb["caption"],
             "hashtags": fb["hashtags"], "photo_queries": ["student library", "laptop notes desk", "university campus"]}
    offer = S.offer_of(d, lang)
    look = ctx.look(fmt)
    if PO.PAL[look["pal"]]["bg"] in ("#F1F0EC", "#FFC414", "#FF7417"):  # на видео текст белый — светлые палитры дают только акцент
        look["pal"] = random.choice(["black", "graphite", "navy"])
    t = P.L[lang]
    frames = [re.sub(r"^\s*\d+[.)]\s*", "", fr) for fr in d["frames"][:4]]
    voices = list(d.get("voice") or [])
    price = "Оценка — бесплатно" if lang == "ru" else "Бағалау — тегін"
    scenes = [{"title": d["hook"], "kicker": "Disserio", "accent": d.get("accent", "")}]
    scenes += [{"title": fr, "kicker": f"{t['step']} {i + 1}", "number": True} for i, fr in enumerate(frames)]
    scenes.append({"title": offer["title"], "kicker": offer["name"], "final": True, "price": price})
    end = ("Нужна помощь? Пишите в директ или в ватсап, ответим за пятнадцать минут." if lang == "ru"
           else "Көмек керек пе? Директке немесе ватсапқа жазыңыз, он бес минутта жауап береміз.")
    for i, sc in enumerate(scenes):
        sc["voice"] = voices[i] if i < len(voices) else (end if sc.get("final") else sc["title"])
        sc["caption"] = sc["voice"]
        sc["bg"] = reel_bg(ctx, d, i, look) if not sc.get("final") else scenes[0]["bg"]
    path = reel3.build(ctx.r, scenes, lang, os.path.join(OUT, f"reel_{lang}.mp4"), os.path.join(OUT, "reel_work"), look,
                       seed=random.randint(0, 10**6))
    tiktok(ctx, scenes, d, lang, look)
    cap = ig_caption(d, lang)
    if not ctx.dry:
        ctx.meta.ig_reel(path, cap)
    else:
        print("---- Reel caption ----\n" + cap, "\nролик:", path)
    ctx.hist.setdefault("titles", []).append(S.norm(d["hook"]))
    ctx.log("ig_reel", lang, ai, format=fmt, hook=hook, service=offer["slug"], title=d.get("hook"), poster=look)


# ------------------------------------------------------------------ TikTok (ручная публикация)
TT_TAGS = {"ru": "#студент #учеба #универ #курсовая #диплом #советыстудентам #лайфхакидляучебы #казахстан #сессия",
           "kk": "#студент #оқу #университет #курстықжұмыс #диплом #кеңес #қазақстан #сессия"}
TT_END = {"ru": ("Сохрани, чтобы не потерять", "Сохраняй видео и подписывайся: каждый день полезные советы для студентов."),
          "kk": ("Жоғалтпау үшін сақтап қой", "Видеоны сақтап, жазылыңыз: күн сайын студенттерге пайдалы кеңестер.")}


def tiktok(ctx, scenes, d, lang, look):
    """TikTok не даёт публиковать публично через API без аудита, а рекламу «напишем за вас» удаляет.
    Поэтому делаем полезную версию ролика без цены и предложения услуги и присылаем её в личный Telegram:
    владелец сохраняет видео и публикует в TikTok вручную (около минуты)."""
    chat = os.getenv("TIKTOK_CHAT_ID", "").strip()
    if not chat:
        return
    text = " ".join([d.get("hook", "")] + list(d.get("frames") or []))
    if re.search(r"₸|тенге|теңге|заказ|тапсырыс|под ключ|сделаем за вас|напишем за вас|купи", text, re.I):
        print("[tiktok] ролик-объявление с ценой или заказом — в TikTok не отправляем (правила TikTok)")
        return
    try:
        import reel3
        import telegram as T
        title, voice = TT_END[lang]
        sc = [dict(x) for x in scenes[:-1]] + [{"title": title, "kicker": "Disserio", "final": True, "price": "", "follow": "＋ " + ("Подписаться" if lang == "ru" else "Жазылу"), "voice": voice, "caption": voice, "bg": scenes[0]["bg"]}]
        path = reel3.build(ctx.r, sc, lang, os.path.join(OUT, f"tiktok_{lang}.mp4"), os.path.join(OUT, "tt_work"), look, seed=random.randint(0, 10**6))
        cap = f"{d['hook']}\n\n{TT_TAGS[lang]}"
        if ctx.dry:
            print("---- TikTok ----\n" + cap, "\nролик:", path)
            return
        T.send_video(chat, path, "🎬 Ролик для TikTok. Сохрани видео и опубликуй, текст для подписи — следующим сообщением.")
        T.send_message(chat, cap)
        ctx.log("tiktok", lang, "—", title=d.get("hook"))
    except Exception as e:  # TikTok не должен ломать Reels
        print("TikTok: пропуск —", e)


# ------------------------------------------------------------------ Instagram: сторис
def t_ig_story(ctx, lang):
    ctx.bank = BK.take(ctx.hist, "ig_story", lang)
    if ctx.bank:
        d, ai, kind = ctx.bank["d"], ctx.bank["ai"], ctx.bank["meta"].get("story_kind")
    else:
        kind = S.pick_story_kind(ctx.hist)
        d, ai = generate_json(C.SYSTEM, S.prompt_story(kind, lang, ctx.hist), S.v_story)
    if not d:
        fc = C.FALLBACK_CARD["urgent"][lang]
        d = {"service": "zadaniya", "kicker": "Disserio", "title": fc["title"], "sub": fc["bullets"][1], "photo_query": "student laptop night"}
    offer = S.offer_of(d, lang)
    look = ctx.look({"objection": "objection", "myth": "myth"}.get(kind), kind="story")
    img, ameta = ctx.ai_poster(d, offer, lang, "story", f"story_{lang}")
    if img is None:
        ph = ctx.po_photo(look, d, 1080, 1920)
        img = ctx.shoot_po(look, "story", d, lang, 1080, 1920, ph, name=f"story_{lang}", offer=offer)
    if not ctx.dry:
        ctx.meta.ig_story(img)
    ctx.log("ig_story", lang, ai, story_kind=kind, style=f'poster:{look["layout"]}', service=offer["slug"], poster=look, **ameta)


# ------------------------------------------------------------------ Facebook
def t_fb(ctx, lang):
    ctx.bank = BK.take(ctx.hist, "fb", lang)
    if ctx.bank:
        d, ai = ctx.bank["d"], ctx.bank["ai"]
        fmt, hook = ctx.bank["meta"].get("format"), ctx.bank["meta"].get("hook")
    else:
        fmt, hook = S.pick_format(ctx.hist), S.pick_hook(ctx.hist)
        d, ai = generate_json(C.SYSTEM, S.prompt_fb(fmt, hook, lang, ctx.hist, month_ctx()), S.v_fb(ctx.hist))
    if not d:
        d = {"service": "nauchnaya-statya", "kicker": "Disserio", "title": "Статья к сроку — *без паники*" if lang == "ru" else "Мақала — *уақытында*",
             "sub": "", "text": C.FB_FALLBACK[lang], "photo_query": "university library books"}
    offer = S.offer_of(d, lang)
    look = ctx.look(fmt)
    img, ameta = ctx.ai_poster(d, offer, lang, "post", f"fb_{lang}")
    if img is None:
        ph = ctx.po_photo(look, d, 1080, 1350)
        img = ctx.shoot_po(look, "single", d, lang, 1080, 1350, ph, name=f"fb_{lang}", offer=offer)
    style = f'poster:{look["layout"]}' 
    text = d["text"].strip() + C.CTA["fb"][lang]
    if not ctx.dry:
        ctx.meta.fb_post([img], text)
    else:
        print("---- FB ----\n" + text)
    S.remember(ctx.hist, d)
    ctx.log("fb", lang, ai, format=fmt, hook=hook, service=offer["slug"], style=style, title=d.get("title"), poster=look, **ameta)


# ------------------------------------------------------------------ Threads
def t_threads(ctx, lang):
    """Threads: чередуем пост с картинкой, карусель из 3 картинок и короткий текст-вопрос."""
    used = ctx.hist.setdefault("threads", [])
    n = ctx.count("threads")
    ctx.bank = BK.take(ctx.hist, "threads", lang) if ["image", "carousel", "image", "text"][n % 4] == "image" else None
    if ctx.bank:
        d, ai = ctx.bank["d"], ctx.bank["ai"]
    else:
        d, ai = generate_json(C.SYSTEM, C.prompt_threads(lang, used), C.v_threads)
    if not d:
        txt = random.choice(C.THREADS_FALLBACK[lang])
        d = {"topic": "совет", "text": txt, "title": "Совет *дня*" if lang == "ru" else "Күн *кеңесі*", "sub": "", "cards": [],
             "photo_query": "student desk books"}
    used.append(d.get("topic", "")[:60])
    n = ctx.count("threads")
    mode = ["image", "carousel", "image", "text"][n % 4]
    if mode == "carousel" and len(d.get("cards") or []) < 2:
        mode = "image"
    cta = C.CTA["threads"][lang]
    body = d["text"].strip()
    if len(body) + len(cta) > 495:  # лимит Threads 500 — сокращаем текст, номер оставляем целым
        body = body[:495 - len(cta) - 1].rsplit(" ", 1)[0] + "…"
    text = body + cta
    images, style, ameta = [], None, {}
    if mode == "image" and d.get("title"):
        aimg, ameta = ctx.ai_poster(d, S.offer_of({}, lang), lang, "post", f"threads_{lang}")
        if aimg is not None:
            images, style = [aimg], "aiposter"
    if images:
        pass
    elif mode != "text" and d.get("title"):
        offer = S.offer_of({}, lang)
        look = ctx.look()
        style = f'poster:{look["layout"]}'
        ph = ctx.po_photo(look, d, 1080, 1350)
        if mode == "image":
            images = [ctx.shoot_po(look, "cover", d, lang, 1080, 1350, ph, 1, 1, f"threads_{lang}", offer)]
        else:
            images = [ctx.shoot_po(look, "cover", d, lang, 1080, 1350, ph, 1, 3, f"threads_{lang}", offer)]
            for i, cd in enumerate(d["cards"][:2]):
                images.append(ctx.shoot_po(look, "slide", cd, lang, 1080, 1350, ph, i + 2, 3, f"threads_{lang}", offer, i))
    else:
        mode = "text"
    if not ctx.dry:
        ctx.meta.threads(text, images)
    else:
        print(f"---- Threads ({mode}, картинок {len(images)}) ----\n" + text)
    ctx.log("threads", lang, ai, topic=d.get("topic"), mode=mode, style=style, **ameta)




# ------------------------------------------------------------------ v8: креативный движок (creative.py)
def _today(ctx, task, **kw):
    day = CR.astana_today().isoformat()
    out = 0
    for x in ctx.hist.get("log", []):
        at = x.get("at", "")
        try:
            d = (datetime.datetime.fromisoformat(at) + datetime.timedelta(hours=5)).date().isoformat()
        except Exception:
            continue
        if d == day and x.get("task") == task and all(x.get(k) == v for k, v in kw.items()):
            out += 1
    return out


def _try_v8(fn):
    """Сначала новый движок; при любой ошибке — прежний, чтобы публикация не сорвалась."""
    def wrap(ctx, lang):
        if CR.enabled():
            try:
                return V8[fn.__name__](ctx, lang)
            except Exception as e:
                import traceback
                traceback.print_exc()
                print(f"[v8] {fn.__name__}: {e} — публикую прежним движком")
        return fn(ctx, lang)
    wrap.__name__ = fn.__name__
    return wrap


def v8_ig_post(ctx, lang):
    if ctx.count("ig_post") % 3 != 2:
        ims, d, b, m = CR.carousel(ctx, "ig_post", lang)
    else:
        im, d, b, m = CR.single(ctx, "ig_post", lang)
        ims = [im]
    cap = CR.caption(d, b, lang)
    if not ctx.dry:
        ctx.meta.ig_post(ims, cap)
    else:
        print("---- IG ----\n" + cap)
    ctx.log("ig_post", lang, m.pop("ai"), engine="v8", title=CR.plain(d["headline"]), kind=m.pop("kind", "single"), **m)


def v8_fb(ctx, lang):
    im, d, b, m = CR.single(ctx, "fb", lang, kind="fb")
    text = CR.caption(d, b, lang, "fb")
    if not ctx.dry:
        ctx.meta.fb_post([im], text)
    else:
        print("---- FB ----\n" + text)
    ctx.log("fb", lang, m.pop("ai"), engine="v8", title=CR.plain(d["headline"]), **m)


def v8_ig_story(ctx, lang):
    if not _today(ctx, "ig_story", kind="series"):
        ims, d, b, m = CR.series(ctx, "ig_story", lang)
        kind = "series"
    else:
        im, d, b, m = CR.single(ctx, "ig_story", lang, 1080, 1920, hero=False)
        ims, kind = [im], "single"
    if not ctx.dry:
        for im in ims:
            ctx.meta.ig_story(im)
            time.sleep(3)
    ctx.log("ig_story", lang, m.pop("ai"), engine="v8", kind=kind, title=CR.plain(d["headline"]), **m)


def v8_threads(ctx, lang):
    im, d, b, m = CR.single(ctx, "threads", lang, hero=False, kind="threads")
    text = CR.caption(d, b, lang, "threads")
    if not ctx.dry:
        ctx.meta.threads(text, [im])
    else:
        print("---- Threads ----\n" + text)
    ctx.log("threads", lang, m.pop("ai"), engine="v8", mode="image", title=CR.plain(d["headline"]), **m)


def v8_tg(ctx, lang):
    import telegram as T
    im, d, b, m = CR.single(ctx, "tg", lang, hero=False)
    chat = os.getenv("TELEGRAM_CHANNEL", "@disserio")
    ru = lang == "ru"
    links = (f'\n\n📩 <a href="https://wa.me/77766202909">WhatsApp</a> · <a href="https://t.me/soavtorpro">Telegram</a> · '
             f'<a href="https://{b["site"]}">{b["site"]}</a>')
    if b["biz"]:
        links += ('\n💼 ' + ("Примеры" if ru else "Мысалдар") + ': <a href="https://disserio.com">disserio.com</a> · <a href="https://soavtor.org">soavtor.org</a>')
    body = html.escape(d["caption"].strip())
    cap = body[:1024 - len(links) - 2].rsplit(" ", 1)[0] + "…" + links if len(body) + len(links) > 1024 else body + links
    if not ctx.dry:
        T.send_photo(chat, im, cap, lang)
    else:
        print("---- TG ----\n" + cap)
    ctx.log("tg", lang, m.pop("ai"), engine="v8", format="v8", title=CR.plain(d["headline"]), **m)


def v8_ig_reel(ctx, lang):
    ig, tt, d, b, m = CR.reel(ctx, "ig_reel", lang)
    cap = CR.caption(d, b, lang)
    if not ctx.dry:
        ctx.meta.ig_reel(ig, cap)
    else:
        print("---- Reel ----\n" + cap, ig, tt)
    chat = os.getenv("TIKTOK_CHAT_ID", "").strip()
    if chat and not ctx.dry:
        try:
            import telegram as T
            tags = " ".join("#" + str(x).lstrip("#").replace(" ", "") for x in (d.get("hashtags") or [])[:8])
            ttcap = (d["hook"] + "\n\n" + ("Пишите в директ или по ссылке в профиле 👆" if lang == "ru" else "Директке немесе профильдегі сілтеме арқылы жазыңыз 👆")
                     + "\n\n" + tags)
            T.send_video(chat, tt, "🎬 Ролик для TikTok. Сохраните видео и опубликуйте, подпись — следующим сообщением.")
            T.send_message(chat, ttcap)
            ctx.log("tiktok", lang, "—", engine="v8", title=d["hook"])
        except Exception as e:
            print("TikTok: пропуск —", e)
    ctx.log("ig_reel", lang, m.pop("ai"), engine="v8", title=d["hook"], **m)


V8 = {"t_ig_post": v8_ig_post, "t_fb": v8_fb, "t_ig_story": v8_ig_story, "t_threads": v8_threads, "t_tg": v8_tg, "t_ig_reel": v8_ig_reel}

TASKS = {"tg": _try_v8(t_tg), "ig_post": _try_v8(t_ig_post), "ig_reel": _try_v8(t_ig_reel), "ig_story": _try_v8(t_ig_story), "fb": _try_v8(t_fb), "threads": _try_v8(t_threads)}
OLD_TASKS = {"tg": t_tg, "ig_post": t_ig_post, "ig_reel": t_ig_reel, "ig_story": t_ig_story, "fb": t_fb, "threads": t_threads}
