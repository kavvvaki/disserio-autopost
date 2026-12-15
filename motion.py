"""Моушн-реклама автоматизации бизнеса (Reels / TikTok / Shorts), 1080×1920.

Ролик — это HTML-страница с CSS-анимациями. Мы «прокручиваем» её время кадр за кадром (Web Animations API)
и снимаем JPEG-кадры в ffmpeg. Сцены: кинетический текст по словам, ноутбук и телефон с настоящими сайтами
disserio.com и soavtor.org, лента соцсетей, которая заполняется сама, календарь автопостинга, конвейер,
честный график роста, варианты пакетов и финал с контактами. Мужской «дорогой» голос + караоке-субтитры.

Без чисел подписчиков/просмотров: показываем СИСТЕМУ (сайт, приложение, публикации каждый день), а не охваты.
"""
import html, json, os, random, re, subprocess

import creative as CR

E = html.escape
W, H, FPS = 1080, 1920, 30
OUT = CR.OUT
PLATFORMS = ["Instagram", "TikTok", "Threads", "Facebook", "Telegram", "YouTube Shorts", "VK", "LinkedIn"]

HOOKS_RU = [
    ("SMM *без SMM-щика*", "Хотите, чтобы соцсети вашего бизнеса вели себя сами?"),
    ("Соцсети *на автопилоте*", "Ваш Instagram и TikTok могут работать без вас. Каждый день."),
    ("Реклама, которая *выходит сама*", "Представьте: реклама вашего бизнеса выходит сама, каждый день."),
    ("Забудьте про *посты*", "Забудьте про посты. Мы сделаем так, что они выходят сами."),
]
DEFAULT_RU = {
    "hook": {"h": "SMM *без SMM-щика*", "v": "Хотите, чтобы соцсети вашего бизнеса вели себя сами?"},
    "offer": {"h": "Что мы *делаем*", "items": ["Сайт под ключ", "Мобильное приложение", "Соцсети на автопилоте"],
              "v": "Мы делаем для бизнеса сайт, приложение и соцсети на автопилоте."},
    "site": {"h": "Сайт *под ключ*", "t": "Находят в Google и Яндексе", "v": "Сайт под ключ, который находят в Google и Яндексе."},
    "app": {"h": "Своё *приложение*", "t": "Android и iPhone", "v": "Своё приложение для Android и iPhone."},
    "feed": {"h": "Соцсети *сами*", "t": "Посты · Reels · сторис · карусели", "v": "А посты, рилсы и сторис выходят сами. Каждый день."},
    "calendar": {"h": "Заказали *один раз*", "t": "Дальше всё работает само", "v": "Вы заказываете один раз, дальше всё работает без вас."},
    "proof": {"h": "Так работает *Disserio*", "t": "Публикации каждый день — автоматически",
              "v": "Так уже работает наш проект Disserio: публикации каждый день, автоматически."},
    "growth": {"h": "Охват → *клиенты*", "t": "Новый аккаунт сначала набирает охват, потом приводит клиентов",
               "v": "Новый аккаунт сначала набирает охват, а потом приводит клиентов."},
    "cta": {"h": "Напишите *нам*", "t": "Расчёт — бесплатно", "v": "Напишите в директ или ватсап, рассчитаем бесплатно."},
    "caption": ("Соцсети вашего бизнеса могут работать сами 🤖\n\n"
                "Что мы делаем:\n🌐 Сайт под ключ — его находят в Google и Яндексе\n📱 Мобильное приложение для Android и iPhone\n"
                "🔁 Соцсети на автопилоте — посты, Reels, сторис и карусели выходят сами каждый день в Instagram, TikTok, Threads, Facebook, Telegram, YouTube Shorts\n\n"
                "Можно всё вместе или что-то одно. Новые аккаунты с нуля или ваши существующие. Любой дизайн под ваш бренд.\n\n"
                "Вы заказываете один раз — дальше всё работает без вас. Новый аккаунт сначала набирает охват, потом приводит клиентов.\n\n"
                "Так уже работает наш проект Disserio."),
    "hashtags": ["автоматизация", "smm", "бизнес", "маркетинг", "сайтподключ", "приложение", "продвижение", "контент", "reels", "предприниматель",
                 "казахстан", "disserio"],
}

ORDER = ["hook", "offer", "site", "app", "feed", "calendar", "proof", "growth", "cta"]


def script(lang, hist):
    """Чёткий, проверенный сценарий: ЧТО делаем — с первых секунд. Меняется крючок (и язык)."""
    d = json.loads(json.dumps(DEFAULT_RU, ensure_ascii=False))
    recent = [x.get("headline", "") for x in hist.get("creative", []) if x.get("layout") == "motion"][-3:]
    pool = [h for h in HOOKS_RU if CR.plain(h[0]) not in recent] or HOOKS_RU
    h, v = random.choice(pool)
    d["hook"] = {"h": h, "v": v}
    if lang == "ru":
        return d, "script"
    from ai import generate_json
    import content as C

    def val(x):
        for k in ORDER:
            assert x[k]["h"] and x[k]["v"], k
        assert len(x["offer"]["items"]) >= 3
    x, ai = generate_json(C.SYSTEM, "Переведи на казахский язык (без русских слов, просто и понятно предпринимателю), сохрани JSON, "
                          "ключи и *звёздочки*: " + json.dumps(d, ensure_ascii=False), val)
    if not x:
        raise RuntimeError("нет казахского сценария")
    return x, ai


STUDY_ORDER = ["hook", "pain", "offer", "flow", "site", "options", "cta"]


def study_script(lang, hist, svc):
    """Чёткий рекламный сценарий по ОДНОЙ учебной/научной услуге. ИИ пишет текст по жёсткому шаблону, валидатор следит за ясностью."""
    from ai import generate_json
    import content as C
    ru = lang == "ru"
    name, short = svc[lang]["name"], svc[lang]["short"]
    recent = [x.get("headline", "") for x in hist.get("creative", []) if x.get("layout") == "motion"][-20:]
    lng = "на русском языке" if ru else "на казахском языке (без русских слов)"
    sample = {
        "hook": {"h": "Курсовая горит? *Поможем*", "v": "Курсовая горит, а времени нет? Мы поможем."},
        "pain": {"h": "Знакомо?", "items": ["Нет времени", "Непонятна методичка", "Научрук вернул работу", "Сроки горят"],
                 "v": "Нет времени, непонятна методичка, а сроки горят."},
        "offer": {"h": "Что мы *делаем*", "items": ["Курсовая под ключ", "Расчёты и чертежи", "Правки до сдачи"],
                  "v": "Мы помогаем с курсовой: расчёты, чертежи и правки до сдачи."},
        "flow": {"h": "Как это *работает*", "steps": ["Пишете нам", "Оценка и срок", "Работа по этапам", "Готово + правки"],
                 "v": "Пишете нам, получаете оценку и срок, дальше работаем по этапам."},
        "site": {"h": "Всё на *disserio.com*", "t": "16 услуг для студентов и учёных", "v": "Все услуги и заявка — на сайте disserio.com."},
        "options": {"h": "Почему *мы*", "cards": ["По методичке кафедры", "Правки до сдачи", "Конфиденциально"],
                    "v": "По методичке вашей кафедры, с правками и конфиденциально."},
        "cta": {"h": "Напишите *нам*", "t": "Оценка — бесплатно", "v": "Напишите в директ или ватсап, оценим бесплатно."},
        "caption": "подпись 400–800 символов: 1-я строка прямо называет услугу; что входит (эмодзи-список); как заказать; призыв",
        "hashtags": ["12 хэштегов без #"],
    }
    prompt = (f"Сценарий рекламного Reels {lng} для бренда Disserio. УСЛУГА: «{name}» — {short}. Срок от {svc['days']} дн. "
              "Аудитория: студенты, магистранты, докторанты, учёные Казахстана. Это РЕКЛАМА: с первых секунд понятно, какая услуга и что делать. "
              "Заголовки «h» 2–5 слов, одно слово в *звёздочках*. «v» — закадровый голос 5–11 слов, живо, рубленые фразы. "
              "В «offer» — что конкретно входит в ЭТУ услугу (3 пункта до 26 символов), и «offer.v» обязательно называет услугу. "
              "Это помощь, консультации и сопровождение (никогда «напишем за вас», «купить»). Не называй цены и суммы. "
              "Не выдумывай отзывы, цифры клиентов и гарантии оценок. "
              f"Крючок не должен повторять прошлые: {'; '.join(recent) or '—'}.\n"
              f"Верни JSON с теми же ключами, что в образце (образец для курсовой — перепиши под услугу): {json.dumps(sample, ensure_ascii=False)}")

    def v(d):
        for k in STUDY_ORDER:
            assert d[k]["h"] and d[k]["v"] and len(d[k]["v"].split()) <= 13, k
        assert len(d["pain"]["items"]) >= 4 and len(d["offer"]["items"]) >= 3 and len(d["flow"]["steps"]) >= 4 and len(d["options"]["cards"]) >= 3
        assert len(d["caption"]) > 250 and not CR.PRICE_RE.search(json.dumps(d, ensure_ascii=False))
        assert CR.plain(d["hook"]["h"]) not in recent
    d, ai = generate_json(C.SYSTEM, prompt, v)
    if not d:
        raise RuntimeError("ИИ не дал сценарий услуги")
    d["order"] = STUDY_ORDER
    d["label"] = name
    return d, ai


def pick_service(hist):
    """Услуга для ролика: та, что дольше всех не была в роликах (без повторов, по кругу все 16)."""
    import strategy as S
    rec = [x.get("service") for x in hist.get("creative", []) if x.get("layout") == "motion"]
    slugs = [s["slug"] for s in S.SERVICES]
    slugs.sort(key=lambda sl: (len(rec) - rec[::-1].index(sl)) if sl in rec else -1)
    return S.SVC[slugs[0]]


# ------------------------------------------------------------------ скриншоты настоящих сайтов
def shots(b):
    """disserio.com (ноутбук) и soavtor.org (телефон). Нет сети — None, сцена рисует свой макет."""
    out = {}
    os.makedirs(OUT, exist_ok=True)
    try:
        if True:
            for name, url, vp, mob in (("site", "https://disserio.com/", (1440, 900), False), ("app", "https://soavtor.org/", (390, 844), True)):
                try:
                    pg = b.new_page(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=2 if mob else 1, is_mobile=mob)
                    pg.goto(url, wait_until="networkidle", timeout=45000)
                    pg.wait_for_timeout(1500)
                    path = os.path.join(OUT, f"shot_{name}.png")
                    pg.screenshot(path=path, full_page=True)
                    from PIL import Image
                    im = Image.open(path)
                    lim = vp[1] * (2 if mob else 1) * 5
                    if im.height > lim:
                        im.crop((0, 0, im.width, lim)).save(path)
                    out[name] = path
                    pg.close()
                except Exception as e:
                    print(f"[motion] скриншот {url}: {type(e).__name__} {str(e)[:120]}")
    except Exception as e:
        print(f"[motion] скриншоты: {e}")
    return out


# ------------------------------------------------------------------ HTML ролика
CSS = """
#st{position:absolute;inset:0;overflow:hidden;background:#07080c}
.grid{position:absolute;inset:-200px;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);
background-size:90px 90px;animation:drift 40s linear 0s infinite}
@keyframes drift{to{transform:translate(90px,180px)}}
.glow{position:absolute;width:1500px;height:1500px;border-radius:50%;opacity:.5;background:radial-gradient(circle,var(--g) 0%,transparent 62%);animation:float 9s ease-in-out 0s infinite alternate}
@keyframes float{to{transform:translate(160px,260px) scale(1.15)}}
.sc{position:absolute;inset:0;opacity:0;animation:vis var(--d) linear var(--s) both}
@keyframes vis{0%{opacity:0;transform:scale(1.04)}5%{opacity:1;transform:scale(1)}94%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.98)}}
.top{position:absolute;left:76px;right:76px;top:150px}
.k{font:700 24px Mono;letter-spacing:.18em;color:var(--acc);text-transform:uppercase;opacity:0;animation:up .5s ease-out calc(var(--s) + .1s) both}
.h{font:900 132px/.92 Cond;text-transform:uppercase;color:#fff;margin-top:18px}
.h span{display:inline-block;opacity:0;animation:wIn .55s cubic-bezier(.2,.9,.25,1.2) both;margin-right:.18em}
@keyframes wIn{from{opacity:0;transform:translateY(60px) scale(.85)}to{opacity:1;transform:none}}
@keyframes up{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:none}}
@keyframes pop{from{opacity:0;transform:scale(.6)}70%{transform:scale(1.05)}to{opacity:1;transform:scale(1)}}
.t{font:600 38px/1.3 Inter;color:rgba(255,255,255,.85);margin-top:24px;opacity:0;animation:up .6s ease-out calc(var(--s) + .7s) both}
.cap{position:absolute;left:70px;right:70px;bottom:150px;text-align:center;font:700 44px/1.3 Inter;color:rgba(255,255,255,.35)}
.cap i{font-style:normal;animation:hl .2s linear both}
@keyframes hl{to{color:#fff;text-shadow:0 0 24px rgba(255,255,255,.35)}}
.br{position:absolute;left:76px;top:70px;z-index:5}
/* сцены */
.note{position:absolute;left:110px;right:110px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15);border-radius:30px;padding:30px 36px;
font:600 40px Inter;color:#fff;display:flex;gap:26px;align-items:center;opacity:0;animation:pop .45s ease-out both}
.note b{width:56px;height:56px;border-radius:50%;background:#ff3b30;display:grid;place-items:center;font:800 32px Inter;flex:none}
.strike{position:absolute;left:90px;right:90px;height:8px;background:var(--acc);border-radius:8px;transform-origin:left;transform:scaleX(0);animation:sx .4s ease-out both}
@keyframes sx{to{transform:scaleX(1)}}
.laptop{position:absolute;left:60px;right:60px;top:720px;height:620px;opacity:0;animation:pop .7s ease-out calc(var(--s) + .4s) both}
.laptop .scr{position:absolute;left:40px;right:40px;top:0;height:560px;background:#111;border-radius:26px 26px 0 0;border:14px solid #222;overflow:hidden}
.laptop .base{position:absolute;left:0;right:0;top:560px;height:40px;background:linear-gradient(#bbb,#777);border-radius:0 0 30px 30px}
.scroll{position:absolute;left:0;width:100%;top:0;animation:scr var(--d) linear var(--s) both}
@keyframes scr{0%,12%{transform:translateY(0)}100%{transform:translateY(var(--dy))}}
.phone{position:absolute;left:290px;width:500px;top:640px;height:1000px;border-radius:70px;border:16px solid #1c1c22;background:#000;overflow:hidden;
box-shadow:0 40px 120px rgba(0,0,0,.6),0 0 0 2px #444;opacity:0;animation:pop .7s ease-out calc(var(--s) + .4s) both}
.phone:before{content:"";position:absolute;left:50%;top:14px;width:130px;height:34px;background:#000;border-radius:20px;transform:translateX(-50%);z-index:3}
.fg{position:absolute;inset:60px 10px 10px;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;align-content:start}
.fg div{aspect-ratio:4/5;border-radius:6px;opacity:0;animation:pop .35s ease-out both;padding:10px;font:900 22px/.95 Cond;text-transform:uppercase;color:#fff;
display:flex;align-items:flex-end;overflow:hidden}
.pill{position:absolute;padding:16px 28px;border-radius:999px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.25);font:700 30px Inter;color:#fff;
opacity:0;animation:pop .4s ease-out both}
.cal{position:absolute;left:80px;right:80px;top:700px;display:grid;grid-template-columns:repeat(7,1fr);gap:12px}
.cal div{aspect-ratio:1;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);position:relative;font:600 24px Inter;color:rgba(255,255,255,.5);padding:10px}
.cal div i{position:absolute;inset:0;border-radius:18px;background:var(--acc);opacity:0;animation:pop .25s ease-out both;display:grid;place-items:center;font:900 44px Inter;color:#07080c;font-style:normal}
.flow{position:absolute;left:120px;right:120px;top:700px;display:flex;flex-direction:column;gap:46px}
.flow div{position:relative;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.18);border-radius:26px;padding:28px 34px;font:800 46px Inter;color:#fff;
opacity:0;animation:up .45s ease-out both}
.flow div:after{content:"";position:absolute;left:60px;bottom:-48px;width:4px;height:46px;background:linear-gradient(var(--acc),transparent)}
.flow div:last-child{background:var(--acc);color:#07080c}.flow div:last-child:after{display:none}
.chart{position:absolute;left:90px;right:90px;top:760px;height:620px}
.chart path{stroke:var(--acc);stroke-width:10;fill:none;stroke-linecap:round;stroke-dasharray:2000;stroke-dashoffset:2000;animation:draw 2.6s ease-in-out calc(var(--s) + .5s) both}
@keyframes draw{to{stroke-dashoffset:0}}
.chart .ax{position:absolute;left:0;right:0;bottom:-60px;display:flex;justify-content:space-between;font:600 26px Mono;color:rgba(255,255,255,.5)}
.cards{position:absolute;left:90px;right:90px;top:720px;display:flex;flex-direction:column;gap:26px}
.cards div{border-radius:30px;padding:40px;font:800 54px Inter;color:#fff;background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.04));
border:1px solid rgba(255,255,255,.2);opacity:0;animation:flip .6s ease-out both;transform-origin:top}
@keyframes flip{from{opacity:0;transform:perspective(900px) rotateX(-70deg)}to{opacity:1;transform:none}}
.ct{position:absolute;left:80px;right:80px;top:820px;display:flex;flex-direction:column;gap:18px}
.ct div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18);border-radius:26px;padding:30px 34px;font:700 40px Inter;color:#fff;
display:flex;justify-content:space-between;opacity:0;animation:up .45s ease-out both}.ct span{color:var(--acc)}
.badge{position:absolute;left:80px;right:80px;top:1440px;text-align:center;font:800 46px Inter;color:#07080c;background:var(--acc);border-radius:999px;padding:26px;
opacity:0;animation:pop .5s ease-out both}
"""


def _words(text, s, step=0.16):
    out, i = [], 0
    for w in (text or "").split():
        acc = w.startswith("*") or bool(re.search(r"\*[?!.,:;…»)]*$", w))
        w2 = E(w.replace("*", ""))
        style = "color:var(--acc)" if acc else ""
        out.append(f'<span style="animation-delay:{s + 0.15 + i * step:.2f}s;{style}">{w2}</span>')
        i += 1
    # *многословный акцент* — подсветим всё между звёздочками
    joined = " ".join(out)
    return joined


def _accent(text):
    """Отмечает слова внутри *…* (в том числе несколько слов)."""
    parts, on, res = re.split(r"(\*)", text or ""), False, []
    for p in parts:
        if p == "*":
            on = not on
            continue
        for w in p.split():
            if res and re.fullmatch(r"[?!.,:;…»)]+", w):   # знак препинания — к предыдущему слову
                res[-1] = res[-1] + w
                continue
            res.append(("*" + w + "*") if on else w)
    return " ".join(res)


def _cap(line, s, dur):
    ws = (line or "").split()
    n = sum(len(w) + 1 for w in ws) or 1
    pos, out = 0, []
    for w in ws:
        out.append(f'<i style="animation-delay:{s + 0.25 + (dur - 0.6) * pos / n:.2f}s">{E(w)}</i>')
        pos += len(w) + 1
    return '<div class="cap">' + " ".join(out) + "</div>"


def build_html(d, durs, shots_, p, lang):
    ru = lang == "ru"
    order = d.get("order", ORDER)
    secs, s = [], 0.0
    for k in order:
        secs.append((k, s, durs[k]))
        s += durs[k]
    body = []
    for k, s, dur in secs:
        x = d[k]
        head = (f'<div class="top"><div class="k">{E({"hook": d.get("label") or ("Сайты · приложения · соцсети на автопилоте" if ru else "Сайттар · қосымшалар · автопилоттағы әлеуметтік желілер")}.get(k, ""))}</div>'
                f'<div class="h">{_words(_accent(x["h"]), s)}</div>'
                + (f'<div class="t">{E(x.get("t", ""))}</div>' if x.get("t") else "") + "</div>")
        inner = ""
        if k == "hook" and d.get("label"):
            inner = f'<div class="badge" style="top:1250px;animation-delay:{s + 1.0:.2f}s">{E(d["label"])}</div>'
        elif k == "hook":
            plats = [(90, 1180), (600, 1120), (300, 1310), (700, 1300), (110, 1460), (560, 1470)]
            inner = "".join(f'<div class="pill" style="left:{lx}px;top:{ly}px;animation-delay:{s + 1.0 + i * 0.18:.2f}s">{E(PLATFORMS[i])}</div>'
                            for i, (lx, ly) in enumerate(plats))
        elif k == "pain":
            for i, it in enumerate(x["items"][:4]):
                top = 640 + i * 190
                inner += (f'<div class="note" style="top:{top}px;animation-delay:{s + .3 + i * .35:.2f}s"><b>!</b>{E(it)}</div>'
                          f'<div class="strike" style="top:{top + 54}px;animation-delay:{s + dur - 1.1 + i * .12:.2f}s"></div>')
        elif k == "offer":
            inner = '<div class="cards" style="top:640px">' + "".join(
                f'<div style="animation-delay:{s + .35 + i * .45:.2f}s;font-size:64px"><span style="color:var(--acc);font:900 70px Cond;margin-right:26px">0{i + 1}</span>{E(c)}</div>'
                for i, c in enumerate(x["items"][:3])) + "</div>"
        elif k == "proof":
            if shots_.get("site"):
                inner = (f'<div class="laptop" style="top:700px"><div class="scr"><img class="scroll" src="file://{shots_["site"]}" style="--dy:-900px"></div>'
                         f'<div class="base"></div></div>')
            inner += (f'<div class="pill" style="left:80px;top:1440px;animation-delay:{s + .8:.2f}s">✓ Instagram</div>'
                      f'<div class="pill" style="left:420px;top:1440px;animation-delay:{s + 1.0:.2f}s">✓ Threads</div>'
                      f'<div class="pill" style="left:720px;top:1440px;animation-delay:{s + 1.2:.2f}s">✓ Telegram</div>')
        elif k == "site":
            if shots_.get("site"):
                from PIL import Image
                im = Image.open(shots_["site"])
                hh = int(im.height * 932 / im.width)
                inner = (f'<div class="laptop"><div class="scr"><img class="scroll" src="file://{shots_["site"]}" style="--dy:-{max(0, hh - 532)}px"></div>'
                         f'<div class="base"></div></div>')
            else:
                inner = '<div class="laptop"><div class="scr" style="background:linear-gradient(135deg,#0f3d3a,#0f2f43)"></div><div class="base"></div></div>'
            inner += f'<div class="badge" style="animation-delay:{s + 1.4:.2f}s">disserio.com</div>'
        elif k == "app":
            if shots_.get("app"):
                from PIL import Image
                im = Image.open(shots_["app"])
                hh = int(im.height * 468 / im.width)
                inner = f'<div class="phone"><img class="scroll" src="file://{shots_["app"]}" style="--dy:-{max(0, hh - 940)}px"></div>'
            else:
                inner = '<div class="phone" style="background:linear-gradient(160deg,#1d3a8a,#0b1633)"></div>'
            inner += (f'<div class="pill" style="left:60px;top:1480px;animation-delay:{s + 1.2:.2f}s">Android</div>'
                      f'<div class="pill" style="left:820px;top:1520px;animation-delay:{s + 1.4:.2f}s">iPhone</div>')
        elif k == "feed":
            cols = ["#ff6b4a", "#4d8bff", "#5ef2c1", "#c8ff3d", "#ff4fd8", "#ffb23e", "#d9c27a", "#ff3b30", "#7c5cff", "#00c2ff", "#ffd60a", "#2bd576",
                    "#ff8fab", "#4d8bff", "#ffb23e"]
            words = ["Новинка", "Reels", "Акция", "Кейс", "Сторис", "Отзыв", "Совет", "Итоги", "Анонс", "Live", "Топ-5", "Мы", "Хит", "Новое", "Скоро"]
            cells = "".join(f'<div style="background:linear-gradient(160deg,{c},#07080c);animation-delay:{s + .5 + i * (dur - 1.4) / 15:.2f}s">{w}</div>'
                            for i, (c, w) in enumerate(zip(cols, words)))
            inner = f'<div class="phone"><div class="fg">{cells}</div></div>'
            pl = [(40, 760), (790, 840), (30, 1240), (800, 1320), (40, 1500), (800, 1540)]
            inner += "".join(f'<div class="pill" style="left:{lx}px;top:{ly}px;animation-delay:{s + .8 + i * .25:.2f}s">{E(PLATFORMS[i])}</div>'
                             for i, (lx, ly) in enumerate(pl))
        elif k == "calendar":
            days = "".join(f'<div>{i + 1}<i style="animation-delay:{s + .4 + i * (dur - 1.0) / 28:.2f}s">✓</i></div>' for i in range(28))
            hdr = "Пн Вт Ср Чт Пт Сб Вс" if ru else "Дс Сс Ср Бс Жм Сн Жс"
            inner = (f'<div style="position:absolute;left:80px;right:80px;top:640px;display:flex;justify-content:space-around;font:700 26px Mono;'
                     f'color:rgba(255,255,255,.5)">{"".join(f"<span>{w}</span>" for w in hdr.split())}</div><div class="cal">{days}</div>')
        elif k == "flow":
            inner = '<div class="flow">' + "".join(f'<div style="animation-delay:{s + .4 + i * .45:.2f}s">{E(st)}</div>' for i, st in enumerate(x["steps"][:5])) + "</div>"
        elif k == "growth":
            lab = ["1 нед", "2 нед", "1 мес", "2 мес", "3 мес"] if ru else ["1 апта", "2 апта", "1 ай", "2 ай", "3 ай"]
            inner = ('<div class="chart"><svg viewBox="0 0 900 620" width="900" height="620"><path d="M10 600 C 200 590, 300 570, 420 520 S 650 300, 890 30"/></svg>'
                     '<div class="ax">' + "".join(f"<span>{w}</span>" for w in lab) + "</div></div>")
        elif k == "options":
            inner = '<div class="cards">' + "".join(f'<div style="animation-delay:{s + .5 + i * .4:.2f}s">{E(c)}</div>' for i, c in enumerate(x["cards"][:3])) + "</div>"
        elif k == "cta":
            rows = [("Direct", "→"), ("WhatsApp", CR.WA), ("Telegram", CR.TG), ("Сайт" if ru else "Сайт", "disserio.com")]
            inner = '<div class="ct">' + "".join(f'<div style="animation-delay:{s + .6 + i * .25:.2f}s">{E(a)}<span>{E(b)}</span></div>'
                                                 for i, (a, b) in enumerate(rows)) + "</div>"
            inner += f'<div class="badge" style="top:1330px;animation-delay:{s + 1.8:.2f}s">{E(x.get("t") or "")}</div>'
        if k == "hook":
            head = head.replace('class="top"', 'class="top" style="top:430px"').replace('class="h"', 'class="h" style="font-size:176px"')
        body.append(f'<section class="sc" style="--s:{s:.2f}s;--d:{dur:.2f}s">{head}{inner}{_cap(x["v"], s, dur)}</section>')
    total = sum(durs[k] for k in order)
    stage = (f'<div id="st"><div class="grid"></div><div class="glow" style="left:-300px;top:-200px;--g:{p["acc"]}"></div>'
             f'<div class="glow" style="right:-400px;bottom:-300px;--g:#4d3bff;animation-delay:-4s"></div>'
             f'<div class="br">{CR.brand()}</div>{"".join(body)}</div>')
    return CR.page(CSS, stage, W, H, p).replace(CR.FIT, ""), total


def render(b, html_str, total, out):
    tmp = os.path.join(OUT, "_motion.html")
    open(tmp, "w", encoding="utf-8").write(html_str)
    n = int(total * FPS)
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-crf", "19", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    if True:
        pg = b.new_page(viewport={"width": W, "height": H}, device_scale_factor=1)
        pg.goto("file://" + tmp)
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(800)
        pg.evaluate("()=>{window.__A=document.getAnimations();__A.forEach(a=>a.pause())}")
        import base64
        cdp = pg.context.new_cdp_session(pg)
        for f in range(n):
            pg.evaluate("t=>__A.forEach(a=>{a.currentTime=t})", f * 1000 / FPS)
            r = cdp.send("Page.captureScreenshot", {"format": "jpeg", "quality": 88, "optimizeForSpeed": True})
            ff.stdin.write(base64.b64decode(r["data"]))
            if f % 150 == 0:
                print(f"[motion] кадр {f}/{n}")
        pg.close()
    ff.stdin.close()
    ff.wait()
    return out


def make(ctx, lang, study=False):
    """→ (reels.mp4, tiktok.mp4, d, b, meta). study=True — ролик об одной учебной/научной услуге."""
    import music, voice
    svc = pick_service(ctx.hist) if study else None
    d, ai = study_script(lang, ctx.hist, svc) if study else script(lang, ctx.hist)
    ORDER_ = d.get("order", ORDER)
    pal = CR._pick([k for k in CR.PAL if k not in ("olive", "red")], CR._recent(ctx.hist, "palette", 4))
    p = CR.PAL[pal]
    work = os.path.join(OUT, "motion")
    os.makedirs(work, exist_ok=True)
    lines = [d[k]["v"] for k in ORDER_]
    vo = None
    try:
        vo = voice.speak_full(lines, lang, os.path.join(work, "voice"), male=True, per_line=2.9)
    except Exception as e:
        print(f"[voice] {e}")
    if vo:
        bd = vo[1]
        durs = {k: bd[i + 1] - bd[i] for i, k in enumerate(ORDER_)}
        durs[ORDER_[0]] += 0.2
        durs[ORDER_[-1]] += 1.2
    else:
        durs = {k: max(2.6, len(lines[i]) / 15) for i, k in enumerate(ORDER_)}
    sh = shots(ctx.r.b) if ("site" in ORDER_ or "app" in ORDER_) else {}
    html_str, total = build_html(d, durs, sh, p, lang)
    silent = render(ctx.r.b, html_str, total, os.path.join(work, "silent.mp4"))
    mus = os.path.join(work, "music.wav")
    import openverse
    credit = openverse.bed(ctx.hist, work, mus, total + 1)
    inputs, flt = ["-i", silent, "-i", mus], []
    if vo:
        inputs += ["-i", vo[0]]
        flt.append("[2:a]aresample=44100,aformat=channel_layouts=stereo,adelay=200|200[vo]")
        flt.append("[1:a]volume=0.14[m]")
        flt.append("[m][vo]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]")
    else:
        flt.append("[1:a]volume=0.9,loudnorm=I=-16:TP=-1.5[a]")
    out = os.path.join(OUT, f"motion_{lang}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error"] + inputs + ["-filter_complex", ";".join(flt), "-map", "0:v", "-map", "[a]",
                    "-t", f"{total:.2f}", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", out], check=True)
    if study:
        b = {"biz": False, "slug": svc["slug"], "name": svc[lang]["name"], "price": None, "days": svc["days"], "site": CR.SITE}
    else:
        b = {"biz": True, "slug": "biz", "name": "biz", "price": None, "days": None, "site": "disserio.com"}
    dd = {"headline": d["hook"]["h"], "caption": d["caption"] + (("\n\n" + credit) if credit else ""), "hashtags": d.get("hashtags", []), "hook": CR.plain(d["hook"]["h"]), "idea": "motion"}
    CR._remember(ctx.hist, "ig_reel", lang, b, dd, "motion", "motion", pal)
    return out, out, dd, b, {"ai": ai, "palette": pal, "service": b["slug"], "theme": "study" if study else "biz", "voice": bool(vo),
                             "shots": ",".join(sh), "kind": "motion"}
