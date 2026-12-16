"""Ежедневная статья блога: пишет RU, переводит на EN и KK, сохраняет в blog_daily.json.
Запускается workflow daily-article (раз в сутки). Ключи ИИ берутся из переменных окружения (GitHub Secrets).
Если ИИ недоступен — статья в этот день не выходит (лучше пропуск, чем слабый текст)."""
import datetime, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, ".."))
sys.path.insert(0, HERE)
from ai import generate_json
from blog_topics import TOPICS, TOPICS_3D, TOPICS_DRAW
import data, topic_engine

PATH = os.path.join(HERE, "blog_daily.json")
SVC = [s["slug"] for s in data.SERVICES] + ["3d"]
SYS = ("Ты редактор образовательного блога для студентов и аспирантов (Казахстан и СНГ). Пишешь точно и по делу, без воды и рекламы. "
       "Не выдумывай цифры, законы, названия документов, исследования и цитаты. Если не уверен — формулируй общо или не пиши. "
       "Не обещай результатов и не предлагай писать работу за студента: учим понимать, структурировать и оформлять. Возвращай только JSON.")


def slugify(s):
    tr = dict(zip("абвгдеёжзийклмнопрстуфхцчшщъыьэюя", ["a","b","v","g","d","e","e","zh","z","i","y","k","l","m","n","o","p","r","s","t","u","f","kh","ts","ch","sh","sch","","y","","e","yu","ya"]))
    s = "".join(tr.get(c, c) for c in s.lower())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")[:70].strip("-")


def words(d):
    n = len(d["title"].split()) + len(d["desc"].split())
    for h, ps, li in d["sec"]:
        n += len(h.split()) + sum(len(p.split()) for p in ps) + sum(len(x.split()) for x in li)
    return n


def _norm(d):
    """Мягко чиним типичные отклонения ИИ: пункт раздела с 2 элементами, строка вместо списка, словарь вместо тройки."""
    out = []
    for x in d.get("sec") or []:
        if isinstance(x, dict):
            x = [x.get("title") or x.get("h") or "", x.get("paragraphs") or x.get("p") or [], x.get("list") or x.get("items") or []]
        x = list(x) if isinstance(x, (list, tuple)) else [str(x)]
        while len(x) < 3:
            x.append([])
        x = x[:3]
        for i in (1, 2):
            if isinstance(x[i], str):
                x[i] = [x[i]] if x[i].strip() else []
        out.append(x)
    if out:
        d["sec"] = out


def check(d, min_words):
    _norm(d)
    assert isinstance(d.get("title"), str) and 20 <= len(d["title"]) <= 120, "title"
    assert isinstance(d.get("desc"), str) and 60 <= len(d["desc"]) <= 220, "desc"
    assert isinstance(d.get("sec"), list) and len(d["sec"]) >= 4, "sec"
    for x in d["sec"]:
        assert len(x) == 3 and isinstance(x[0], str) and isinstance(x[1], list) and isinstance(x[2], list), "sec item"
        assert all(isinstance(p, str) for p in x[1] + x[2]), "sec text"
    assert words(d) >= min_words, f"мало слов: {words(d)}"


def pick_topic(store):
    s, t = topic_engine.next_topic(store)
    if s:
        return s, t
    used = {a["topic"] for a in store}
    pool = (TOPICS_3D, TOPICS_DRAW, TOPICS)[len(store) % 3]  # чередуем: 3D/10D · чертежи · общие темы
    for svc, t in pool + TOPICS + TOPICS_3D + TOPICS_DRAW:
        if t not in used:
            return svc, t
    titles = [a["ru"]["title"] for a in store][-80:]
    prompt = ("Предложи ОДНУ новую тему статьи для студентов (курсовые, дипломы, диссертации, статьи, оформление, защита), которой нет в списке. "
              f"Список: {json.dumps(titles, ensure_ascii=False)}. Верни JSON: {{\"svc\": один из {SVC}, \"topic\": \"тема\"}}")
    d, _ = generate_json(SYS, prompt, lambda d: (d["svc"] in SVC and len(d["topic"]) > 15) or (_ for _ in ()).throw(AssertionError("topic")))
    return (d["svc"], d["topic"]) if d else (None, None)


LANG_NAME = {"en": "английский язык (естественный академический английский для студентов из разных стран)",
             "kk": "казахский язык (литературный казахский, без лишних русских слов, термины как в вузах Казахстана)"}


def translate(ru, lang):
    p = (f"Переведи статью на {LANG_NAME[lang]}. Сохрани структуру JSON: title, desc, sec — список из [заголовок, [абзацы], [пункты списка]]. "
         "Ничего не добавляй и не убирай. Названия систем и программ оставь как есть.\n" + json.dumps({"title": ru["title"], "desc": ru["desc"], "sec": ru["sec"]}, ensure_ascii=False))

    def v(d, n=len(ru["sec"])):
        check(d, 400)
        assert len(d["sec"]) == n, "число разделов"
    d, _ = generate_json("Ты профессиональный переводчик академических текстов. Возвращай только JSON.", p, v)
    if not d:
        return None
    return {"slug": ru["slug"], "svc": ru["svc"], "title": d["title"], "desc": d["desc"], "sec": [list(x) for x in d["sec"]]}


def finish_pending(store):
    """Дописываем переводы к ранее сохранённым статьям (если ИИ был перегружен)."""
    done = False
    for rec in store:
        for lang in ("en", "kk"):
            if lang not in rec:
                tr = translate(rec["ru"], lang)
                if tr:
                    rec[lang] = tr; done = True
                    print(f"[daily] дописан перевод {lang}: {rec['slug']}")
    return done


def main():
    store = json.load(open(PATH, encoding="utf-8")) if os.path.exists(PATH) else []
    today = datetime.date.today().isoformat()
    if finish_pending(store):
        json.dump(store, open(PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    per_day = int(os.getenv("PER_DAY", "3"))
    if sum(a["date"] == today for a in store) >= per_day and not os.getenv("FORCE"):
        print("[daily] норма статей на сегодня выполнена"); return 0
    svc, topic = pick_topic(store)
    if not svc:
        print("[daily] нет темы"); return 1
    prompt = (f"Напиши статью для блога по теме: «{topic}». Русский язык. Структура JSON: "
              '{"title": "заголовок до 100 знаков", "desc": "описание 110–180 знаков для поисковой выдачи", '
              '"sec": [["заголовок раздела", ["абзац", "абзац"], ["пункт списка", "пункт списка"]], ...]}. '
              "5–7 разделов; в каждом либо абзацы, либо список, либо оба; общий объём 900–1300 слов (не меньше 800). Конкретные шаги, примеры, типичные ошибки, короткий чек-лист в конце. "
              "Не раскрывай внутреннюю технологию и приёмы работы студии: объясняй проблему, критерии выбора и когда разумно заказать профессиональную работу. Без цен и сроков студии. "
              "Органично используй 3–5 поисковых фраз по теме (в заголовках и тексте, без переспама): " + ", ".join(topic_engine.keywords_for(svc, topic)) + ". "
              "Без вводных фраз вроде «в современном мире», без рекламы услуг, без выдуманных статистик и ссылок.")
    ru, ai = generate_json(SYS, prompt, lambda d: check(d, 480))
    if not ru:
        print("[daily] ИИ недоступен — сегодня без статьи"); return 0
    base = slugify(ru["title"])
    if any(base == a["slug"] for a in store):
        base += "-" + today.replace("-", "")
    rec = {"date": today, "slug": base, "svc": svc, "topic": topic, "ai": ai,
           "ru": {"slug": base, "svc": svc, "title": ru["title"], "desc": ru["desc"], "sec": [list(x) for x in ru["sec"]]}}
    for lang in ("en", "kk"):
        tr = translate(rec["ru"], lang)
        if tr:
            rec[lang] = tr
        else:
            print(f"[daily] перевод {lang} не удался — статья сохранена, переведём при следующем запуске")
    store.append(rec)
    json.dump(store, open(PATH, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"[daily] ✓ {today}: {ru['title']} ({base})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
