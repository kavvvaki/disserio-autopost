"""Главный скрипт: выбирает формат, пишет текст через ИИ, рисует картинки и ролик, публикует.

Запуск:
  python post.py                 — по расписанию (язык по расписанию, формат по дню недели)
  python post.py --lang kk       — принудительно язык
  python post.py --format carousel
  python post.py --dry-run       — ничего не публикует, сохраняет картинки и ролик в out/
"""
import argparse, datetime, html, json, os, random
import content as C
import render as R
from ai import generate_json
from config import LANG_BY_HOUR

HERE = os.path.dirname(os.path.abspath(__file__))
HIST = os.path.join(HERE, "history.json")


def pick_lang(hist, task):
    """Около 15% публикаций каждой площадки на казахском, остальное на русском (по истории последних 20)."""
    import config as CF
    share = getattr(CF, "KK_SHARE", 0.15)
    last = [x.get("lang") for x in hist.get("log", []) if x.get("task") == task and x.get("lang") in ("ru", "kk")][-20:]
    if not last:
        return "ru"
    return "kk" if last.count("kk") / len(last) < share and last[-1] != "kk" else "ru"


def load_hist():
    try:
        return json.load(open(HIST, encoding="utf-8"))
    except Exception:
        return {"topics": [], "services": [], "log": []}


def save_hist(h):
    for k in ("topics", "services", "log", "threads"):
        h[k] = h.get(k, [])[-300:]
    h["photos"] = h.get("photos", [])[-500:]
    json.dump(h, open(HIST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)


def caption(text, tags, lang, with_links):
    e = html.escape(text.strip())
    tags = " ".join("#" + t.lstrip("#").replace(" ", "") for t in (tags or [])[:6])
    links = ""
    if with_links:
        site = "https://disserio.com/" + ("" if lang == "ru" else "kk/")
        links = (f'\n\n👉 <a href="{site}">Сайт: disserio.com</a> · '
                 f'<a href="https://wa.me/77766202909">WhatsApp</a> · '
                 f'<a href="https://t.me/soavtorpro">Telegram</a>')
    out = e + links + ("\n\n" + tags if tags else "")
    if len(out) > 1024:
        cut = 1024 - len(links) - len(tags) - 8
        out = e[:cut].rsplit(" ", 1)[0] + "…" + links + ("\n\n" + tags if tags else "")
    return out


def plain_caption(text, tags, lang):
    """Подпись для Instagram/Threads/Facebook: без HTML, со ссылкой текстом."""
    tail = "\n\n👉 Расчёт и заказ: disserio.com (ссылка в профиле)" if lang == "ru" else \
           "\n\n👉 Есептеу және тапсырыс: disserio.com (сілтеме профильде)"
    tags = " ".join("#" + t.lstrip("#").replace(" ", "") for t in (tags or [])[:8])
    return (text.strip() + tail + ("\n\n" + tags if tags else ""))[:2150]


def make_content(fmt, lang, hist):
    """Возвращает dict: тип, данные от ИИ, функция отрисовки под любой размер."""
    if fmt == "carousel":
        topic = C.pick_topic(hist)
        d, used = generate_json(C.SYSTEM, C.prompt_carousel(topic, lang), C.v_carousel)
        d = d or C.FALLBACK_CAROUSEL[lang]
        hist["topics"].append(topic)
        slides = d["slides"][:6]

        def html_pages(style, w, h, seed):
            import design as D
            f = D.STYLES[style]
            total = len(slides) + 2
            pages = [f("cover", d, lang, w, h, page=1, total=total, seed=seed)]
            pages += [f("slide", s_, lang, w, h, page=i + 2, total=total, seed=seed) for i, s_ in enumerate(slides)]
            pages.append(f("final", d, lang, w, h, page=total, total=total, seed=seed))
            return pages

        def draw(seed, th):
            total = len(slides) + 2
            ims = [R.cover(d["title"], lang, total, seed, th)]
            ims += [R.slide(s["h"], s["t"], lang, i + 2, total, seed, th) for i, s in enumerate(slides)]
            ims.append(R.final_slide(lang, total, seed, th))
            return ims
        return {"d": d, "ai": used, "draw": draw, "html": html_pages, "styles": ["editorial", "glass", "notebook"],
                "extra": {"topic": topic}}

    if fmt == "service":
        svc = C.pick_service(hist)
        d, used = generate_json(C.SYSTEM, C.prompt_service(svc, lang), C.v_card)
        d = d or C.fallback_service(svc, lang)
        label = "Услуга" if lang == "ru" else "Қызмет"
        price = None  # цены не показываем
        hist["services"].append(svc["slug"])
        extra = {"service": svc["slug"]}
    elif fmt == "urgent":
        d, used = generate_json(C.SYSTEM, C.prompt_urgent(lang), C.v_card)
        d = d or dict(C.FALLBACK_CARD["urgent"][lang], chat=C.FALLBACK_CHAT[lang])
        label, price, extra = ("Срочно" if lang == "ru" else "Шұғыл"), None, {}
    elif fmt == "soavtor":
        d, used = generate_json(C.SYSTEM, C.prompt_soavtor(lang), C.v_card)
        d = d or C.FALLBACK_CARD["soavtor"][lang]
        d["caption"] += "\n\n👉 soavtor.org"
        label, price, extra = "soavtor.org", None, {}
    else:
        raise SystemExit(f"Неизвестный формат: {fmt}")

    d.setdefault("chat", C.FALLBACK_CHAT[lang] if fmt != "soavtor" else [])
    card_d = dict(d, label=label, price=price)

    def draw(seed, th, with_final=False):
        ims = [R.card(d["title"], d["bullets"], label, lang, price, seed, th)]
        if with_final:
            ims.append(R.final_slide(lang, 2, seed, th))
        return ims

    def html_pages(style, w, h, seed, with_final=False):
        import design as D
        f = D.STYLES[style]
        pages = [f("card", card_d, lang, w, h, seed=seed)]
        if with_final:
            pages.append(D.STYLES["glass" if style == "chat" else style]("final", card_d, lang, w, h, seed=seed))
        return pages
    styles = ["glass"] if fmt == "soavtor" else ["chat", "editorial", "glass", "notebook"]
    return {"d": d, "ai": used, "draw": draw, "html": html_pages, "styles": styles, "extra": extra}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--slot", help="s1…s5 из config.SLOTS")
    ap.add_argument("--task", help="одно задание: tg, ig_post, ig_reel, ig_story, fb, threads")
    ap.add_argument("--lang")
    ap.add_argument("--format", help="для tg: carousel, service, urgent, soavtor, poll; check — проверка ключей")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()
    # Выключатель: файл AUTOPOST_PAUSED в корне репозитория или переменная AUTOPOST_PAUSED=1 останавливают все публикации.
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), "AUTOPOST_PAUSED")) or os.getenv("AUTOPOST_PAUSED") == "1":
        print("[autopost] ПАУЗА: найден выключатель AUTOPOST_PAUSED. Ничего не публикую.")
        return
    from config import SLOTS, CRON_SLOT, KK_DAYS
    import tasks as TK
    import design as D

    if a.format:
        os.environ["POST_FORMAT"] = a.format
    if (a.format or os.getenv("POST_FORMAT")) == "check":
        import meta
        meta.check()
        return

    now = datetime.datetime.now(datetime.timezone.utc)
    task = a.task or os.getenv("POST_TASK", "").strip()
    if task == "demo":  # примеры дизайна с настоящими фото — скачать в Actions → Artifacts
        import demo
        demo.run()
        return
    slot = a.slot or os.getenv("POST_SLOT", "").strip() or CRON_SLOT.get(os.getenv("GH_SCHEDULE", ""), "")
    if task:
        jobs = [(task, a.lang or os.getenv("POST_LANG") or "auto")]
    else:
        slot = slot or "s1"
        jobs = SLOTS[slot]
    print(f"[run] смена={slot or '-'} задания={jobs}")

    have = {
        "tg": bool(os.getenv("TELEGRAM_BOT_TOKEN")),
        "ig_post": bool(os.getenv("IG_USER_ID")), "ig_reel": bool(os.getenv("IG_USER_ID")),
        "ig_story": bool(os.getenv("IG_USER_ID")), "fb": bool(os.getenv("FB_PAGE_ID")),
        "threads": bool(os.getenv("THREADS_TOKEN")),
    }
    # Сети, отданные другому проекту (IKIKOMA): в них Disserio больше не пишет.
    # Список в HANDED_OVER через запятую: ig, fb, threads, tg. Пусто — работает всё как раньше.
    gone = {x.strip() for x in os.getenv("HANDED_OVER", "").split(",") if x.strip()}
    for name in list(have):
        if name in gone or name.split("_")[0] in gone:
            have[name] = False

    hist = load_hist()
    hist.setdefault("topics", []); hist.setdefault("services", [])
    ok = fail = 0
    with D.Renderer() as r:
        ctx = TK.Ctx(hist, r, a.dry_run)
        for name, lang in jobs:
            if lang == "auto":
                lang = pick_lang(hist, name)
            if not a.dry_run and not have.get(name):
                print(f"[run] {name}: пропуск ({'сеть отдана IKIKOMA' if name in gone or name.split('_')[0] in gone else 'не подключено'})")
                continue
            try:
                TK.TASKS[name](ctx, lang)
                print(f"[run] {name} ({lang}) ✓")
                ok += 1
            except Exception as e:
                import traceback
                traceback.print_exc()
                print(f"[run] {name} ({lang}) ✗ {e}")
                fail += 1
    if not a.dry_run:
        save_hist(hist)
    print(f"[run] готово: успешно {ok}, ошибок {fail}")
    if fail and not ok:
        raise SystemExit(1)


if __name__ == "__main__":
    main()
