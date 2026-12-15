"""Блок «Часто ищут»: варианты поисковых запросов на ru/kk/en для страниц работ, вузов и городов.

Только нейтральные формулировки (помощь, консультация, пример, темы, цена). Без «купить диплом» и обещаний «сдать за вас».
"""
import html

E = html.escape

TITLE = {"ru": "Часто ищут", "kk": "Жиі іздейді", "en": "People also search"}
KICK = {"ru": "Запросы", "kk": "Сұраулар", "en": "Searches"}

# Разговорные названия работ (ru)
SYN = {
    "kursovaya-rabota": ["курсовая", "курсовик", "курсач"],
    "kursovoy-proekt": ["курсовой проект", "курсовое проектирование"],
    "diplomnaya-rabota": ["дипломная", "диплом", "дипломка"],
    "diplomnyy-proekt": ["дипломный проект", "дипломное проектирование"],
    "vkr": ["ВКР", "выпускная работа"],
    "magisterskaya-dissertatsiya": ["магистерская", "магистерская диссертация", "диссертация магистра"],
    "phd-dissertatsiya": ["диссертация PhD", "докторская диссертация"],
    "referat": ["реферат"], "esse": ["эссе"], "doklad": ["доклад"],
    "kontrolnaya-rabota": ["контрольная", "контрольная работа"], "laboratornaya-rabota": ["лабораторная", "лабораторная работа"],
    "rgr": ["РГР", "расчетно-графическая работа"], "reshenie-zadach": ["решение задач", "задачи"],
    "otchet-po-praktike": ["отчет по практике", "отчет по преддипломной практике"],
    "nauchnaya-statya": ["научная статья", "статья"], "tezisy": ["тезисы", "тезисы на конференцию"], "nir": ["НИР", "научно-исследовательская работа"],
    "prezentatsiya": ["презентация"], "biznes-plan": ["бизнес-план"], "chertezh": ["чертеж", "чертежи"], "programma": ["программа", "код"],
}
CITIES_RU = ["Алматы", "Астана", "Шымкент", "Караганда", "Усть-Каменогорск", "Павлодар", "Актобе", "Костанай", "Семей", "Атырау"]
CITIES_KK = ["Алматы", "Астана", "Шымкент", "Қарағанды", "Өскемен", "Павлодар", "Ақтөбе", "Қостанай", "Семей", "Атырау"]
CITIES_EN = ["Almaty", "Astana", "Shymkent", "Karaganda", "Ust-Kamenogorsk", "Pavlodar", "Aktobe", "Kostanay"]


import re

EN_FIX = {"kontrolnaya-rabota": "assignment", "referat": "research paper", "programma": "programming assignment", "nir": "research project"}


def en_name(w):
    return EN_FIX.get(w["slug"]) or re.sub(r"\s*\(.*?\)", "", w["en"]).lower()


def ru_names(w):
    return uniq(SYN.get(w["slug"], [])) if w["slug"] == "programma" else uniq([low(w["ru"])] + SYN.get(w["slug"], []))


def low(x):
    return x if (x[1:2].isupper() or x.startswith(("PhD", "ВКР", "РГР", "НИР", "SWOT"))) else x[:1].lower() + x[1:]


def uniq(xs, n=None):
    seen, out = set(), []
    for x in xs:
        k = x.lower().strip()
        if k and k not in seen:
            seen.add(k)
            out.append(x.strip())
    return out[:n] if n else out


def block(lang, items):
    if not items:
        return ""
    return (f'<section class="wrap sec"><p class="kicker">{E(KICK[lang])}</p><h2 class="h2">{E(TITLE[lang])}</h2><div class="chips">'
            + "".join(f'<span class="chip">{E(x)}</span>' for x in items) + "</div></section>")


def ws(w, s, lang, k=0):
    """Вид работы × дисциплина."""
    if lang == "ru":
        po, sub = s["po"], s["ru"].lower()
        names = ru_names(w)
        c1, c2 = CITIES_RU[k % len(CITIES_RU)], CITIES_RU[(k + 3) % len(CITIES_RU)]
        q = []
        for n in names[:3]:
            q += [f"{n} {po}", f"{n} {po} пример", f"{n} {po} темы"]
        q += [f"помощь с {w['ru_i']} {po}", f"консультация {names[0]} {po}", f"{names[0]} {po} цена", f"{names[0]} {po} срочно",
              f"{names[0]} {po} на казахском", f"{names[0]} {po} по методичке", f"{names[0]} {po} {c1}", f"{names[0]} {po} {c2}",
              f"{names[0]} {sub} Казахстан", f"{sub} {names[-1]}"]
        q += [f"{names[0]} на тему {o[0]}" for o in s["objs"]]
        return uniq(q, 24)
    if lang == "kk":
        sub, n = s["kk"], low(w["kk"])
        c1 = CITIES_KK[k % len(CITIES_KK)]
        q = [f"{sub} бойынша {n}", f"{sub} {n}", f"{sub} {n} үлгі", f"{sub} {n} тақырыптары", f"{sub} {n} көмек", f"{sub} {n} кеңес",
             f"{sub} {n} бағасы", f"{sub} {n} қазақша", f"{sub} {n} {c1}", f"{n} {sub.lower()} әдістемелік нұсқау бойынша"]
        q += [f"{n} тақырыбы: {o[1]}" for o in s["objs"]]
        return uniq(q, 16)
    sub, n = s["en"], en_name(w)
    c1 = CITIES_EN[k % len(CITIES_EN)]
    q = [f"{n} in {sub}", f"{sub} {n} help", f"{sub} {n} examples", f"{sub} {n} topics", f"{sub} {n} writing help",
         f"{sub} {n} Kazakhstan", f"{sub} {n} {c1}", f"{sub} {n} consultation", f"{sub} {n} price"]
    q += [f"{n} on {o[2]}" for o in s["objs"]]
    return uniq(q, 16)


UNI_RU = ["{u} курсовая работа", "{u} курсовая {c}", "{u} дипломная работа", "{u} диплом {c}", "помощь студентам {u}", "помощь студентам {c}",
          "чертежи Компас для {u}", "чертежи КОМПАС-3D {c}", "отчет по практике {u}", "{u} магистерская диссертация", "{u} ВКР",
          "{u} реферат", "{u} контрольная работа", "методичка {u} курсовая", "оформление по ГОСТ {u}", "проверка на антиплагиат {u}",
          "научная статья {u}", "{u} дипломный проект", "консультация по диплому {u}", "курсовая {c} срочно"]
UNI_KK = ["{u} курстық жұмыс", "{u} дипломдық жұмыс", "{u} студенттеріне көмек", "{c} курстық жұмыс", "{c} дипломдық жұмыс",
          "{u} практика бойынша есеп", "{u} магистрлік диссертация", "{u} реферат", "{u} ғылыми мақала", "{u} сызбалар", "{u} әдістемелік нұсқау"]
UNI_EN = ["{u} coursework help", "{u} thesis help", "{u} students help", "{u} dissertation help", "{u} internship report",
          "{u} research paper", "coursework help {c}", "thesis help {c}", "{u} essay help", "{u} assignment help"]


def uni(u, lang, w=None):
    """Страница вуза (w=None) или вуз × вид работы."""
    n = u["name"]
    if lang == "ru":
        c = u["city_ru"]
        q = [t.format(u=n, c=c) for t in UNI_RU]
        if w:
            nm = ru_names(w)
            q = [f"{x} {n}" for x in nm] + [f"{nm[0]} {c}", f"{nm[0]} для студентов {n}", f"помощь с {w['ru_i']} {n}", f"{nm[0]} {n} пример",
                                            f"{nm[0]} {n} методичка", f"{nm[0]} {n} цена", f"{nm[0]} {c} срочно"] + q[:8]
        return uniq(q, 20)
    if lang == "kk":
        c = u.get("city_kk", u["city_ru"])
        q = [t.format(u=n, c=c) for t in UNI_KK]
        if w:
            nm = low(w["kk"])
            q = [f"{n} {nm}", f"{c} {nm}", f"{n} {nm} үлгі", f"{n} {nm} көмек", f"{n} {nm} бағасы"] + q[:6]
        return uniq(q, 14)
    c = "-".join(p.capitalize() for p in u["city"].split("-"))
    q = [t.format(u=n, c=c) for t in UNI_EN]
    if w:
        nm = en_name(w)
        q = [f"{n} {nm} help", f"{nm} help {c}", f"{n} {nm} examples", f"{n} {nm} guidelines"] + q[:6]
    return uniq(q, 14)


def city(c, w, lang):
    """Город × вид работы."""
    us = c["unis"]
    if lang == "ru":
        nm = ru_names(w)
        g = c["name_ru"]
        q = [f"{x} {g}" for x in nm] + [f"{nm[0]} {c['v']}", f"{nm[0]} на заказ {g}", f"помощь с {w['ru_i']} {g}", f"{nm[0]} {g} цена",
                                        f"{nm[0]} {g} срочно", f"{nm[0]} {g} недорого", f"консультация {nm[0]} {g}"]
        q += [f"{nm[0]} {x}" for x in us[:6]]
        return uniq(q, 20)
    if lang == "kk":
        nm, g = low(w["kk"]), c["name_kk"]
        q = [f"{g} {nm}", f"{c['loc_kk']} {nm}", f"{g} {nm} көмек", f"{g} {nm} бағасы", f"{g} {nm} кеңес"] + [f"{x} {nm}" for x in us[:6]]
        return uniq(q, 14)
    nm, g = en_name(w), c["name_en"]
    q = [f"{nm} help {g}", f"{nm} {g}", f"{nm} help in {g} Kazakhstan", f"{g} {nm} price", f"{g} students {nm}"] + [f"{x} {nm}" for x in us[:6]]
    return uniq(q, 14)


TOPIC_W = {"ru": {"kurs": ("курсовых", "курсовой"), "diplom": ("дипломных", "дипломной"), "mag": ("магистерских диссертаций", "магистерской"),
                  "ref": ("рефератов", "реферата"), "esse": ("эссе", "эссе")},
           "kk": {"kurs": "курстық жұмыс", "diplom": "дипломдық жұмыс", "mag": "магистрлік диссертация", "ref": "реферат", "esse": "эссе"},
           "en": {"kurs": "coursework", "diplom": "thesis", "mag": "master's dissertation", "ref": "research paper", "esse": "essay"}}


def topic(style, s, lang, lst):
    """Темы работ по дисциплине."""
    if lang == "ru":
        pl, sg = TOPIC_W["ru"][style]
        po, sub = s["po"], s["ru"].lower()
        q = [f"темы {pl} {po}", f"темы {pl} {po} 2026", f"актуальные темы {pl} {po}", f"интересные темы {pl} {po}", f"темы {pl} {sub}",
             f"тема {sg} работы {po}" if style not in ("esse", "ref") else f"тема {sg} {po}", f"список тем {pl} {po}", f"темы {pl} {po} для колледжа",
             f"темы {pl} {po} Казахстан", f"как выбрать тему {sg} {po}" if style != "esse" else f"как выбрать тему эссе {po}"]
        q += [f"{x}" for x in lst[:6]]
        return uniq(q, 18)
    if lang == "kk":
        n, sub = TOPIC_W["kk"][style], s["kk"]
        q = [f"{sub} {n} тақырыптары", f"{sub} бойынша {n} тақырыптары", f"{sub} {n} тақырыптары 2026", f"{sub} өзекті тақырыптар", f"{n} тақырыптары тізімі {sub.lower()}"]
        return uniq(q + lst[:6], 14)
    n, sub = TOPIC_W["en"][style], s["en"]
    q = [f"{sub} {n} topics", f"{n} topics in {sub}", f"{sub} {n} topics 2026", f"{sub} {n} ideas", f"good {n} topics {sub.lower()}", f"{sub} research topics Kazakhstan"]
    return uniq(q + lst[:6], 14)


def subject(s, lang, works):
    """Хаб дисциплины: все виды работ по ней."""
    if lang == "ru":
        q = []
        for w in works:
            q.append(f"{ru_names(w)[0]} {s['po']}")
        q += [f"помощь {s['po']}", f"помощь студентам {s['po']}", f"консультация {s['po']}", f"задания {s['po']}", f"{s['ru'].lower()} помощь онлайн"]
        return uniq(q, 24)
    if lang == "kk":
        q = [f"{s['kk']} {low(w['kk'])}" for w in works] + [f"{s['kk']} бойынша көмек", f"{s['kk']} тапсырмалар"]
        return uniq(q, 18)
    q = [f"{s['en']} {en_name(w)} help" for w in works] + [f"{s['en']} homework help", f"{s['en']} tutor online"]
    return uniq(q, 18)


HUB_RU = ["курсовая {c}", "курсовая работа {c}", "курсовая {v}", "дипломная работа {c}", "диплом {c}", "ВКР {c}", "магистерская диссертация {c}",
          "помощь студентам {c}", "помощь студентам {v}", "чертежи Компас {c}", "чертежи AutoCAD {c}", "отчет по практике {c}", "реферат {c}",
          "контрольная работа {c}", "научная статья {c}", "антиплагиат {c}", "курсовая на заказ {c}", "диплом на заказ {c}"]
HUB_KK = ["{c} курстық жұмыс", "{l} курстық жұмыс", "{c} дипломдық жұмыс", "{c} студенттерге көмек", "{c} магистрлік диссертация",
          "{c} практика бойынша есеп", "{c} сызбалар", "{c} реферат", "{c} ғылыми мақала"]


HUB_EN = ["coursework help {c}", "thesis help {c}", "dissertation help {c}", "essay writing help {c}", "research paper help {c}",
          "student help {c}", "CAD drawings {c}", "plagiarism check {c}", "master's thesis {c}", "PhD dissertation support {c}", "academic editing {c}"]


def city_hub(lang, name, v, unis, loc=""):
    if lang == "en":
        return uniq([t.format(c=name) for t in HUB_EN] + [f"thesis help {u}" for u in unis[:3]], 16)
    if lang == "ru":
        q = [t.format(c=name, v=v) for t in HUB_RU] + [f"курсовая {u}" for u in unis[:4]] + [f"диплом {u}" for u in unis[:3]]
        return uniq(q, 24)
    q = [t.format(c=name, l=loc) for t in HUB_KK] + [f"{u} курстық жұмыс" for u in unis[:3]]
    return uniq(q, 14)


def svc_city(lang, kws, name, v, unis, loc=""):
    """Услуга × город: ключи услуги с городом, предлогом и вузами."""
    if lang == "en":
        return uniq([f"{k} {name}" for k in kws] + [f"{kws[0]} {u}" for u in unis[:3]] + [f"{kws[0]} {name} online", f"{kws[0]} {name} urgent"], 14)
    if lang == "ru":
        q = []
        for k in kws:
            q += [f"{k} {name}", f"{k} {v}"]
        q += [f"{kws[0]} {u}" for u in unis[:5]] + [f"{kws[0]} {name} цена", f"{kws[0]} {name} срочно"]
        return uniq(q, 22)
    q = [f"{name} {k}" for k in kws] + [f"{loc} {k}" for k in kws[:2]] + [f"{u} {kws[0]}" for u in unis[:3]]
    return uniq(q, 14)
