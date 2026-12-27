"""Большая матрица страниц (RU/KK/EN):
  raboty/{работа}/{предмет}/     — вид работы × предмет (как у Автор24: «курсовая по маркетингу»)
  raboty/, raboty/{работа}/, predmety/, predmety/{предмет}/ — хабы
  temy/{вид}/{предмет}/          — списки тем
  kak-napisat/{работа}/{раздел}/ — руководства
  vuzy/{вуз}/, vuzy/{вуз}/{работа}/ — вузы (RU все; KK/EN — казахстанские)
  goroda/{город}/{работа}/       — дополнительные виды работ по городам
Каждая страница собирается из данных, свойственных именно ей: предмет, его объекты, методы и программы группы,
объём и цена вида работы с коэффициентом группы, темы со сдвигом, перелинковка."""
from html import escape as E
import glob, json, os, re
SPEC_RE = re.compile(r'<select name="spec">.*?</select>', re.S)
from big_subjects import SUBJECTS, GROUPS
from big_works import WORKS, WMAP, TOPIC_KINDS, GUIDES, GUIDE_WORKS, LEVELS, topics, cap
import seo_geo
import seo_q, seo_ru

LI = {"ru": 0, "kk": 1, "en": 2}
SMAP = {s["slug"]: s for s in SUBJECTS}
BY_G = {}
for _s in SUBJECTS:
    BY_G.setdefault(_s["g"], []).append(_s)

L = {
    "ru": dict(help="помощь и консультации", from_="от", days="дн.", price="Цена", term="Срок", vol="Объём", pages="стр.", urgent="Срочно", h24="от 24 часов",
               incl="Что входит", topics="Примеры тем", prices="Цены по уровню обучения", level="Уровень", other_w="Другие работы", other_s="Другие предметы",
               all_t="Все темы", guides="Как написать", works="Виды работ", subjects="Предметы", groups="Направления", methods="Методы", soft="Программы",
               gost="Оформление по ГОСТ и методичке кафедры", plag="Проверка на заимствования перед сдачей", edits="Правки бесплатно до сдачи",
               expl="Объясняем материал, чтобы вы уверенно защитились", vuz="Вузы", cities="Города", more="Подробнее"),
    "kk": dict(help="көмек және кеңес", from_="бастап", days="күн", price="Бағасы", term="Мерзімі", vol="Көлемі", pages="бет", urgent="Шұғыл", h24="24 сағаттан",
               incl="Не кіреді", topics="Тақырып мысалдары", prices="Оқу деңгейі бойынша бағалар", level="Деңгей", other_w="Басқа жұмыстар", other_s="Басқа пәндер",
               all_t="Барлық тақырыптар", guides="Қалай жазу керек", works="Жұмыс түрлері", subjects="Пәндер", groups="Бағыттар", methods="Әдістер", soft="Бағдарламалар",
               gost="МЕМСТ және кафедраның әдістемелік нұсқауы бойынша рәсімдеу", plag="Тапсыру алдында ұқсастыққа тексеру", edits="Тапсырғанға дейін түзетулер тегін",
               expl="Сенімді қорғау үшін материалды түсіндіреміз", vuz="ЖОО", cities="Қалалар", more="Толығырақ"),
    "en": dict(help="help and consultations", from_="from", days="days", price="Price", term="Time", vol="Length", pages="pages", urgent="Urgent", h24="from 24 hours",
               incl="What's included", topics="Topic examples", prices="Prices by level of study", level="Level", other_w="Other work types", other_s="Other subjects",
               all_t="All topics", guides="How to write", works="Work types", subjects="Subjects", groups="Fields", methods="Methods", soft="Software",
               gost="Formatting to GOST and your department's guidelines", plag="Similarity check before submission", edits="Free revisions until submission",
               expl="We explain the material so you can defend with confidence", vuz="Universities", cities="Cities", more="More"),
}


def lw(x):
    return x if (x[1:2].isupper() or x.startswith(("PhD", "SWOT"))) else x[:1].lower() + x[1:]


def pr(x):
    return int(round(x / 500.0) * 500) or 500


def wname(w, lang):
    return w[lang]


def sname(s, lang):
    return s[lang]


def h1_ws(w, s, lang):
    if lang == "ru":
        return f"{w['ru']} {s['po']}"
    if lang == "kk":
        return f"{s['kk']} бойынша {lw(w['kk'])}"
    return f"{w['en']} in {s['en']}"


def allowed(w, s):
    return s["g"] in w["groups"]


def chips(items):
    return "".join(f'<a class="chip" href="{h}">{E(t)}</a>' for t, h in items)


def tasks(items):
    return "".join(f'<a class="task" href="{h}">{E(t)}</a>' for t, h in items)


def ul(items):
    return '<ul class="points">' + "".join(f"<li>{E(x)}</li>" for x in items) + "</ul>"


def sec(kicker, h2, inner):
    return f'<section class="wrap sec"><p class="kicker">{E(kicker)}</p><h2 class="h2">{E(h2)}</h2>{inner}</section>'


class B:
    def __init__(self, g):
        self.g = g
        self.n = 0

    def page(self, lang, path, title, desc, body, crumbs, schema=None, alt=None, ctx="", kw=None, keep_index=False, spec=""):
        g = self.g
        k = len(g.INDEX)
        body = SPEC_RE.sub(lambda m: '<select name="spec"><option value="">—</option>' + (f'<option selected>{E(spec)}</option>' if spec else '') + '</select>', body, count=1)
        g.page(lang, path, title, desc, body, crumbs=crumbs, schema=schema, alt=alt, ctx=ctx, kw=kw)
        if not keep_index:
            del g.INDEX[k:]
        self.n += 1

    def rel(self, lang, path):
        full = self.g.PREFIX[lang] + path
        return "../" * full.count("/")

    def facts(self, lang, price, days, pages):
        l = dict(L[lang])
        if lang == "en" and days == 1:
            l["days"] = "day"
        return (f'<div class="facts"><div><small>{l["price"]}</small><b>{l["from_"] + " " if lang != "kk" else ""}{self.g.money(price)}{" " + l["from_"] if lang == "kk" else ""}</b></div>'
                f'<div><small>{l["term"]}</small><b>{l["from_"] + " " if lang != "kk" else ""}{days} {l["days"]}{" " + l["from_"] if lang == "kk" else ""}</b></div>'
                f'<div><small>{l["vol"]}</small><b>{E(pages_t(pages, lang))}</b></div>'
                f'<div><small>{l["urgent"]}</small><b>{l["h24"]}</b></div></div>')

    def service_schema(self, name, desc, price, area=None):
        g = self.g
        s = {"@context": "https://schema.org", "@type": "Service", "name": name, "description": desc[:300],
             "provider": {"@type": "ProfessionalService", "name": g.BRAND, "url": g.BASE}, "offers": g.offer(price)}
        if area:
            s["areaServed"] = area
        return s


def pages_t(p, lang):
    if lang == "ru":
        return p if not p[0].isdigit() else p.replace("стр", "").strip() + (" стр." if "+" not in p and "слайд" not in p else "")
    m = {"по заданию": {"kk": "тапсырма бойынша", "en": "per task"}, "по методичке": {"kk": "әдістеме бойынша", "en": "per guidelines"},
         "по варианту": {"kk": "нұсқа бойынша", "en": "per variant"}}
    if p in m:
        return m[p][lang]
    p = p.replace("чертежи", {"kk": "сызбалар", "en": "drawings"}[lang]).replace("листов", {"kk": "парақ", "en": "sheets"}[lang]).replace("слайдов", {"kk": "слайд", "en": "slides"}[lang])
    if p[0].isdigit() and not any(x in p for x in ("+", "слайд", "slides")):
        p += " " + L[lang]["pages"]
    return p


# ---------------------------------------------------------------- вид работы × предмет
def work_subject(b, w, s, lang, wi):
    g, l = b.g, L[lang]
    path = f"raboty/{w['slug']}/{s['slug']}/"
    r = b.rel(lang, path)
    pre = g.PREFIX[lang]
    coef, soft, methods, gname = GROUPS[s["g"]]
    price = pr(w["price"] * coef)
    h = h1_ws(w, s, lang)
    i = LI[lang]
    objs = [o[i] for o in s["objs"]]
    if lang == "ru":
        h1 = f"{h}: {l['help']}"
        lead = (f"{w['ru_d']}. Помогаем с {w['ru_i']} по дисциплине «{s['ru']}»: {', '.join(objs)} и другие темы. "
                f"По методичке вашей кафедры, с объяснением материала. Цена от {g.money(price)}, срок от {w['days']} дн.")
        title = f"{h} — от {g.money(price)}, расчёт за 15 минут | {g.BRAND}"
    elif lang == "kk":
        h1 = f"{h}: {l['help']}"
        lead = (f"{w['kk_d']}. «{s['kk']}» пәні бойынша көмектесеміз: {', '.join(objs)} және басқа тақырыптар. "
                f"Кафедраның әдістемелік нұсқауы бойынша, материалды түсіндіре отырып. Бағасы {g.money(price)} бастап, мерзімі {w['days']} күннен.")
        title = f"{h} — {g.money(price)} бастап | {g.BRAND}"
    else:
        h1 = f"{h}: {l['help']}"
        lead = (f"{w['en_d']}. We help with {w['en'].lower()} in {s['en']}: {', '.join(objs)} and other topics, "
                f"following your department's guidelines and explaining the material. From {g.money(price)}, from {w['days']} {'day' if w['days'] == 1 else 'days'}.")
        title = f"{h}: help from {g.money(price)} | {g.BRAND}"
    incl = [f"{l['vol']}: {pages_t(w['pages'], lang)}", f"{l['methods']}: {methods[i]}", f"{l['soft']}: {soft}", l["gost"], l["plag"], l["edits"], l["expl"]]
    tps = topics(s, w["style"], lang, 8, shift=wi * 3)
    lv = "".join(f'<tr><td>{E(x[i])}</td><td>{l["from_"] + " " if lang != "kk" else ""}{g.money(pr(price * x[3]))}{" " + l["from_"] if lang == "kk" else ""}</td>'
                 f'<td>{l["from_"] + " " if lang != "kk" else ""}{max(1, round(w["days"] * (0.8 if x[3] < 1 else 1 if x[3] == 1 else 1.4)))} {l["days"]}{" " + l["from_"] if lang == "kk" else ""}</td></tr>'
                 for x in LEVELS)
    table = f'<div class="tbl"><table class="prices"><thead><tr><th>{l["level"]}</th><th>{l["price"]}</th><th>{l["term"]}</th></tr></thead><tbody>{lv}</tbody></table></div>'
    other_w = [(h1_ws(o, s, lang), f"{r}{pre}raboty/{o['slug']}/{s['slug']}/") for o in WORKS if o is not w and allowed(o, s)]
    sib = [x for x in BY_G[s["g"]] if x is not s]
    k = SUBJECTS.index(s)
    sib = (sib[k % max(1, len(sib)):] + sib[:k % max(1, len(sib))])[:12]
    other_s = [(sname(x, lang), f"{r}{pre}raboty/{w['slug']}/{x['slug']}/") for x in sib]
    tk = next((t for t in TOPIC_KINDS if t[1] == w["style"]), TOPIC_KINDS[0])
    links = [(f"{tk[2 + i]}: {sname(s, lang)}" if lang != "kk" else f"{s['kk']}: {tk[3].lower()}", f"{r}{pre}temy/{tk[0]}/{s['slug']}/")]
    if w["slug"] in GUIDE_WORKS:
        links += [(gd[lang][0], f"{r}{pre}kak-napisat/{w['slug']}/{gd['slug']}/") for gd in GUIDES[:6]]
    if lang == "ru":
        faq_items = [(f"Сколько стоит {lw(w['ru'])} {s['po']}?",
                      f"От {g.money(price)} для бакалавриата. Для колледжа дешевле, для магистратуры дороже — точную цену назовём бесплатно за 15 минут после просмотра задания."),
                     (f"Кто выполняет работы {s['po']}?", f"Специалисты направления «{gname[0]}», которые знают предмет: {', '.join(objs)}. Используем {soft}."),
                     ("Учитываете требования моего вуза?", "Да. Пришлите методичку и требования кафедры — оформим строго по ним, правки до сдачи бесплатно."),
                     ("Можно на казахском или английском?", "Да, выполняем работы на русском, казахском и английском языках.")]
    elif lang == "kk":
        faq_items = [(f"{h} қанша тұрады?", f"Бакалавриат үшін {g.money(price)} бастап. Колледж үшін арзанырақ, магистратура үшін қымбатырақ — тапсырманы көрген соң нақты бағаны 15 минутта тегін айтамыз."),
                     (f"«{s['kk']}» бойынша жұмыстарды кім орындайды?", f"«{gname[1]}» бағытының пәнді білетін мамандары: {', '.join(objs)}. {soft} қолданамыз."),
                     ("Менің ЖОО талаптарымды ескересіздер ме?", "Иә. Әдістемелік нұсқау мен кафедра талаптарын жіберіңіз — дәл соларға сай рәсімдейміз, тапсырғанға дейін түзетулер тегін."),
                     ("Орыс немесе ағылшын тілінде бола ма?", "Иә, жұмыстарды қазақ, орыс және ағылшын тілдерінде орындаймыз.")]
    else:
        faq_items = [(f"How much does {w['en'].lower()} in {s['en']} cost?", f"From {g.money(price)} for bachelor's level; less for college and more for master's. We quote an exact price free within 15 minutes."),
                     (f"Who works on {s['en']} assignments?", f"Specialists in {gname[2].lower()} who know the subject: {', '.join(objs)}. We use {soft}."),
                     ("Do you follow my university's requirements?", "Yes. Send your guidelines and we format strictly to them, with free revisions until submission."),
                     ("Which languages do you work in?", "Russian, Kazakh and English.")]
    faq, fs = g.faq_block(lang, faq_items)
    Q = seo_q.ws(w, s, lang, wi + SUBJECTS.index(s))
    body = f'''{g.page_hero(lang, gname[i], h1, lead, h, b.facts(lang, price, w["days"], w["pages"]))}
{g.guarantees_block(lang, compact=True)}
<section class="wrap sec two-col"><div><p class="kicker">{E(l['incl'])}</p><h2 class="h2">{E(h)}</h2>{ul(incl)}</div>
<div><p class="kicker">{E(l['topics'])}</p><h2 class="h2">{E(sname(s, lang))}</h2>{ul(tps)}</div></section>
{sec(l['prices'], h, table)}
{g.form_block(lang, w["svc"])}
{g.steps_block(lang)}
{faq}
{seo_q.block(lang, Q)}
<section class="wrap sec"><p class="kicker">{E(l['other_w'])}</p><div class="chips">{chips(other_w)}</div></section>
<section class="wrap sec"><p class="kicker">{E(l['other_s'])}</p><div class="chips">{chips(other_s)}</div></section>
<section class="wrap sec"><p class="kicker">{E(l['more'])}</p><div class="chips">{chips(links)}</div></section>
{g.cta_band(lang, h)}'''
    alt = {x: path for x in ("ru", "kk", "en")}
    crumbs = [(l["works"], "raboty/"), (wname(w, lang), f"raboty/{w['slug']}/"), (sname(s, lang), path)]
    kw = {"ru": [f"{w['ru'].lower()} {s['po']}", f"{w['ru'].lower()} {s['po']} на заказ", f"помощь с {w['ru_i']} {s['po']}", f"{w['ru'].lower()} {s['ru'].lower()} цена"] + objs,
          "kk": [h.lower(), f"{s['kk'].lower()} {w['kk'].lower()} тапсырыс"] + objs,
          "en": [h.lower(), f"{s['en'].lower()} {w['en'].lower()} help", f"{s['en'].lower()} {w['en'].lower()} Kazakhstan"] + objs}[lang]
    desc = {"ru": f"{h}: {', '.join(objs)} и другие темы. По методичке кафедры, от {g.money(price)}, срок от {w['days']} дн. Расчёт цены за 15 минут.",
            "kk": f"{h}: {', '.join(objs)} және басқа тақырыптар. Кафедра нұсқауы бойынша, {g.money(price)} бастап. Бағасы 15 минутта.",
            "en": f"{h}: {', '.join(objs)} and more. To your guidelines, from {g.money(price)}. Free quote in 15 minutes."}[lang]
    b.page(lang, path, title, desc, body, crumbs, schema=[b.service_schema(h1, lead, price), fs], alt=alt, ctx=h, kw=seo_q.uniq(kw + Q, 30), spec=sname(s, lang))


def work_hub(b, w, lang):
    g, l, i = b.g, L[lang], LI[lang]
    path = f"raboty/{w['slug']}/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    blocks = ""
    for gk, subs in BY_G.items():
        subs = [s for s in subs if allowed(w, s)]
        if subs:
            blocks += f'<h3 class="h3">{E(GROUPS[gk][3][i])}</h3><div class="tasks">' + tasks([(sname(s, lang), f"{r}{pre}raboty/{w['slug']}/{s['slug']}/") for s in subs]) + "</div>"
    h1 = {"ru": f"{w['ru']}: помощь по всем предметам", "kk": f"{w['kk']}: барлық пәндер бойынша көмек", "en": f"{w['en']} help in every subject"}[lang]
    lead = {"ru": f"{w['ru_d']}. Выберите предмет — покажем примеры тем, цены и сроки.", "kk": f"{w['kk_d']}. Пәнді таңдаңыз — тақырып мысалдарын, баға мен мерзімді көрсетеміз.",
            "en": f"{w['en_d']}. Pick a subject to see topic examples, prices and timelines."}[lang]
    body = f'''{g.page_hero(lang, l['works'], h1, lead, h1, b.facts(lang, w['price'], w['days'], w['pages']))}
<section class="wrap sec"><p class="kicker">{E(l['subjects'])}</p>{blocks}</section>
{g.form_block(lang, w['svc'])}{g.cta_band(lang, h1)}'''
    b.page(lang, path, f"{h1} | {g.BRAND}", lead[:158], body, [(l["works"], "raboty/"), (wname(w, lang), path)],
           schema=[b.service_schema(h1, lead, w["price"])], alt={x: path for x in L}, ctx=h1, keep_index=True)


def works_index(b, lang):
    g, l = b.g, L[lang]
    path = "raboty/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    h1 = {"ru": "Виды работ: от реферата до PhD-диссертации", "kk": "Жұмыс түрлері: рефераттан PhD диссертацияға дейін", "en": "Work types: from essays to PhD dissertations"}[lang]
    lead = {"ru": f"{len(WORKS)} видов работ по {len(SUBJECTS)} предметам. Консультации, помощь и сопровождение на русском, казахском и английском.",
            "kk": f"{len(SUBJECTS)} пән бойынша {len(WORKS)} жұмыс түрі. Қазақ, орыс және ағылшын тілдерінде кеңес, көмек және сүйемелдеу.",
            "en": f"{len(WORKS)} work types across {len(SUBJECTS)} subjects. Help in Russian, Kazakh and English."}[lang]
    body = (f'{g.page_hero(lang, l["works"], h1, lead, h1)}<section class="wrap sec"><div class="tasks">'
            + tasks([(wname(w, lang), f"{r}{pre}raboty/{w['slug']}/") for w in WORKS]) + f'</div></section>'
            + sec(BT[lang][0], BT[lang][0], f'<div class="chips"><a class="chip" href="{r}{pre}baza-tem/">{E(BT[lang][0])}</a></div>')
            + sec(l["subjects"], l["subjects"], f'<div class="chips">{chips([(sname(s, lang), f"{r}{pre}predmety/{s["slug"]}/") for s in SUBJECTS])}</div>')
            + g.form_block(lang))
    b.page(lang, path, f"{h1} | {g.BRAND}", lead, body, [(l["works"], path)], alt={x: path for x in L}, keep_index=True)


def subject_hub(b, s, lang):
    g, l, i = b.g, L[lang], LI[lang]
    path = f"predmety/{s['slug']}/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    coef, soft, methods, gname = GROUPS[s["g"]]
    ws = [(wname(w, lang), f"{r}{pre}raboty/{w['slug']}/{s['slug']}/") for w in WORKS if allowed(w, s)]
    tk = [(t[2 + i], f"{r}{pre}temy/{t[0]}/{s['slug']}/") for t in TOPIC_KINDS]
    objs = [o[i] for o in s["objs"]]
    h1 = {"ru": f"{s['ru']}: помощь студентам и магистрантам", "kk": f"{s['kk']}: студенттер мен магистранттарға көмек", "en": f"{s['en']}: help for students"}[lang]
    lead = {"ru": f"Курсовые, дипломы, диссертации, статьи и задания {s['po']}: {', '.join(objs)}. {cap(methods[0])}.",
            "kk": f"«{s['kk']}» бойынша курстық, дипломдық жұмыстар, диссертациялар, мақалалар мен тапсырмалар: {', '.join(objs)}. {cap(methods[1])}.",
            "en": f"Coursework, theses, dissertations, papers and assignments in {s['en']}: {', '.join(objs)}. {cap(methods[2])}."}[lang]
    body = (f'{g.page_hero(lang, gname[i], h1, lead, h1)}'
            + sec(l["works"], sname(s, lang), f'<div class="tasks">{tasks(ws)}</div>')
            + f'<section class="wrap sec two-col"><div><p class="kicker">{E(l["topics"])}</p>{ul(topics(s, "kurs", lang, 6))}</div>'
            + f'<div><p class="kicker">{E(l["all_t"])}</p><div class="chips">{chips(tk)}</div><p class="muted">{E(l["soft"])}: {E(soft)}</p></div></section>'
            + g.form_block(lang) + seo_q.block(lang, seo_q.subject(s, lang, [w for w in WORKS if allowed(w, s)])) + g.cta_band(lang, h1))
    b.page(lang, path, f"{h1} | {g.BRAND}", lead[:158], body, [(l["subjects"], "predmety/"), (sname(s, lang), path)], alt={x: path for x in L}, ctx=h1, keep_index=True,
           kw=seo_q.subject(s, lang, [w for w in WORKS if allowed(w, s)])[:15])


def subjects_index(b, lang):
    g, l, i = b.g, L[lang], LI[lang]
    path = "predmety/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    blocks = "".join(f'<h3 class="h3">{E(GROUPS[gk][3][i])}</h3><div class="tasks">' + tasks([(sname(s, lang), f"{r}{pre}predmety/{s['slug']}/") for s in subs]) + "</div>"
                     for gk, subs in BY_G.items())
    h1 = {"ru": f"Предметы: {len(SUBJECTS)} дисциплин", "kk": f"Пәндер: {len(SUBJECTS)} пән", "en": f"Subjects: {len(SUBJECTS)} disciplines"}[lang]
    body = f'{g.page_hero(lang, l["subjects"], h1, h1)}<section class="wrap sec">{blocks}</section>{g.form_block(lang)}'
    b.page(lang, path, f"{h1} | {g.BRAND}", h1, body, [(l["subjects"], path)], alt={x: path for x in L}, keep_index=True)


# ---------------------------------------------------------------- темы
REAL = {}
for _f in glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), "topics_real", "*.json")):
    REAL[os.path.basename(_f)[:-5]] = json.load(open(_f, encoding="utf-8"))
HOW = {"ru": ("Темы с данными и методом", "К каждой теме написано, на чём её делать и что измерить. Замените набор данных, город или предприятие на свои, и тема станет вашей."),
       "kk": ("Дерегі мен әдісі көрсетілген тақырыптар", "Әр тақырыпта қандай дерекпен жұмыс істеу және нені өлшеу керегі жазылған. Деректі, қаланы немесе кәсіпорынды өзіңіздікіне ауыстырыңыз."),
       "en": ("Topics with data and method", "Each topic says what to work with and what to measure. Swap the dataset, the city or the company for your own, and the topic becomes yours.")}


def topic_page(b, tk, s, lang, ti):
    g, l, i = b.g, L[lang], LI[lang]
    path = f"temy/{tk[0]}/{s['slug']}/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    real = REAL.get(s['slug'], {}).get(lang, {}).get(tk[1])   # составлены вручную: тема, данные, метод
    lst = [x[0] for x in real] if real else topics(s, tk[1], lang, 30, shift=ti)
    sty = {"kurs": "kursovaya-rabota", "diplom": "diplomnaya-rabota", "mag": "magisterskaya-dissertatsiya", "ref": "referat", "esse": "esse"}[tk[1]]
    w = WMAP[sty]
    if lang == "ru":
        h1 = f"{tk[2]} {s['po']}: {len(lst)} {"тем с данными и методом" if real else "тем"}"
        lead = f"Подборка тем {s['po']} на 2026–2027 учебный год: {', '.join(o[0] for o in s['objs'])}. Поможем сузить тему под вашу кафедру, составить план и подобрать источники."
    elif lang == "kk":
        h1 = f"{s['kk']}: {tk[3].lower()} — {len(lst)} өзекті тақырып"
        lead = f"2026–2027 оқу жылына «{s['kk']}» бойынша тақырыптар: {', '.join(o[1] for o in s['objs'])}. Тақырып таңдауға, жоспар құруға және жұмысты орындауға көмектесеміз."
    else:
        h1 = f"{s['en']} {tk[4].lower()}: {len(lst)} ideas{' with data and method' if real else ''}"
        lead = f"Topic ideas in {s['en']} for 2026–2027: {', '.join(o[2] for o in s['objs'])}. We help you choose a topic, build an outline and complete the work."
    ol = '<ol class="points">' + "".join(f"<li>{E(x)}</li>" for x in lst) + "</ol>"
    if real:
        ol = f'<p class="muted">{E(HOW[lang][1])}</p><ol class="points">' + "".join(f"<li><b>{E(x)}</b><br>{E(h)}</li>" for x, h in real) + "</ol>"
    TQ = seo_q.topic(tk[1], s, lang, lst)
    other = [(t[2 + i] if lang != "kk" else t[3], f"{r}{pre}temy/{t[0]}/{s['slug']}/") for t in TOPIC_KINDS if t is not tk]
    sib = [(sname(x, lang), f"{r}{pre}temy/{tk[0]}/{x['slug']}/") for x in BY_G[s["g"]] if x is not s][:12]
    body = (f'{g.page_hero(lang, l["topics"], h1, lead, h1)}' + sec(l["topics"], HOW[lang][0] if real else sname(s, lang), ol)
            + f'<section class="wrap sec"><div class="chips">{chips([(h1_ws(w, s, lang), f"{r}{pre}raboty/{w["slug"]}/{s["slug"]}/")] + other)}</div></section>'
            + g.form_block(lang, w["svc"]) + seo_q.block(lang, TQ)
            + f'<section class="wrap sec"><p class="kicker">{E(l["other_s"])}</p><div class="chips">{chips(sib)}</div></section>')
    b.page(lang, path, f"{h1} | {g.BRAND}", f"{h1}. {lead}"[:200], body, [(l["all_t"], "temy/"), (tk[2 + i] if lang != "kk" else tk[3], f"temy/{tk[0]}/"), (sname(s, lang), path)],
           schema=[{"@context": "https://schema.org", "@type": "ItemList", "name": h1, "itemListElement": [{"@type": "ListItem", "position": n + 1, "name": x} for n, x in enumerate(lst)]}],
           alt={x: path for x in L}, ctx=h1, kw=TQ[:12])


HUB = {"ru": ("Темы курсовых, дипломных, магистерских, рефератов и эссе", "Темы учебных и научных работ по {n} предметам: выберите вид работы, затем предмет."),
       "kk": ("Курстық, дипломдық, магистрлік жұмыс, реферат және эссе тақырыптары", "{n} пән бойынша жұмыс тақырыптары: алдымен жұмыс түрін, содан кейін пәнді таңдаңыз."),
       "en": ("Thesis, coursework, research paper and essay topics", "Topics for student papers in {n} subjects: choose the type of work, then the subject.")}


def topic_hubs(b, lang):
    g, l, i = b.g, L[lang], LI[lang]
    r0 = b.rel(lang, "temy/")
    pre = g.PREFIX[lang]
    body = f'{g.page_hero(lang, l["all_t"], HUB[lang][0], HUB[lang][1].format(n=len(SUBJECTS)))}<section class="wrap sec"><div class="tasks">' + tasks([(t[2 + i], f"{r0}{pre}temy/{t[0]}/") for t in TOPIC_KINDS]) + f'<a class="task" href="{r0}{pre}baza-tem/">{E(BT[lang][0])}</a>' + "</div></section>" + g.form_block(lang)
    b.page(lang, "temy/", f"{HUB[lang][0]} | {g.BRAND}", HUB[lang][1].format(n=len(SUBJECTS)), body, [(l["all_t"], "temy/")], alt={x: "temy/" for x in L}, keep_index=True)
    for tk in TOPIC_KINDS:
        path = f"temy/{tk[0]}/"
        r = b.rel(lang, path)
        blocks = "".join(f'<h3 class="h3">{E(GROUPS[gk][3][i])}</h3><div class="tasks">' + tasks([(sname(s, lang), f"{r}{pre}temy/{tk[0]}/{s['slug']}/") for s in subs]) + "</div>"
                         for gk, subs in BY_G.items())
        name = tk[2 + i]
        body = f'{g.page_hero(lang, l["all_t"], name, name)}<section class="wrap sec">{blocks}</section>{g.form_block(lang)}'
        b.page(lang, path, f"{name} по {len(SUBJECTS)} предметам | {g.BRAND}" if lang == "ru" else f"{name} | {g.BRAND}", name, body,
               [(l["all_t"], "temy/"), (name, path)], alt={x: path for x in L}, keep_index=True)


# ---------------------------------------------------------------- руководства
def guide_page(b, w, gd, lang):
    g, l, i = b.g, L[lang], LI[lang]
    path = f"kak-napisat/{w['slug']}/{gd['slug']}/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    head, text, check = gd[lang]
    wn = wname(w, lang)
    h1 = {"ru": f"{head}: как написать — {lw(wn)}", "kk": f"{wn}: {head.lower()} қалай жазылады", "en": f"How to write the {head.lower()}: {wn.lower()}"}[lang]
    note = {"ru": f"Для вида работы «{wn}» обычный объём — {pages_t(w['pages'], 'ru')}. {w['ru_d']}.",
            "kk": f"«{wn}» үшін әдеттегі көлемі — {pages_t(w['pages'], 'kk')}. {w['kk_d']}.",
            "en": f"A typical {wn.lower()} is {pages_t(w['pages'], 'en')}. {w['en_d']}."}[lang]
    others = [(x[lang][0], f"{r}{pre}kak-napisat/{w['slug']}/{x['slug']}/") for x in GUIDES if x is not gd]
    ows = [(wname(x, lang), f"{r}{pre}kak-napisat/{x}/{gd['slug']}/".replace(f"/{x}/", f"/{x}/")) for x in []]
    ows = [(wname(WMAP[x], lang), f"{r}{pre}kak-napisat/{x}/{gd['slug']}/") for x in GUIDE_WORKS if x != w["slug"]]
    subj = SUBJECTS[(GUIDES.index(gd) * 7 + GUIDE_WORKS.index(w["slug"]) * 3) % len(SUBJECTS)]
    ex = topics(subj, w["style"], lang, 3)
    exh = {"ru": f"Пример темы ({subj['ru']})", "kk": f"Тақырып мысалы ({subj['kk']})", "en": f"Topic examples ({subj['en']})"}[lang]
    art = f'<section class="wrap sec"><article class="prose"><p>{E(text)}</p><p>{E(note)}</p><h2 class="h2">{"Чек-лист" if lang == "ru" else "Тексеру тізімі" if lang == "kk" else "Checklist"}</h2>{ul(check)}<h3 class="h3">{E(exh)}</h3>{ul(ex)}</article></section>'
    body = (f'{g.page_hero(lang, l["guides"], h1, note, h1)}{art}'
            + f'<section class="wrap sec"><p class="kicker">{E(wn)}</p><div class="chips">{chips(others)}</div></section>'
            + g.form_block(lang, w["svc"])
            + f'<section class="wrap sec"><p class="kicker">{E(head)}</p><div class="chips">{chips(ows)}</div></section>')
    sch = {"@context": "https://schema.org", "@type": "Article", "headline": h1[:110], "description": text[:200], "inLanguage": lang,
           "author": {"@type": "Organization", "name": g.BRAND}, "publisher": {"@type": "Organization", "name": g.BRAND, "logo": {"@type": "ImageObject", "url": f"{g.BASE}/assets/apple-touch-icon.png"}},
           "mainEntityOfPage": f"{g.BASE}/{pre}{path}", "datePublished": "2026-12-09"}
    b.page(lang, path, f"{h1} | {g.BRAND}", f"{h1}. {text}"[:200], body, [(l["guides"], "kak-napisat/"), (wn, f"kak-napisat/{w['slug']}/"), (head, path)],
           schema=[sch], alt={x: path for x in L}, ctx=h1, kw=[h1.lower()])


def guide_hubs(b, lang):
    g, l = b.g, L[lang]
    pre = g.PREFIX[lang]
    r0 = b.rel(lang, "kak-napisat/")
    body = f'{g.page_hero(lang, l["guides"], l["guides"], l["guides"])}<section class="wrap sec"><div class="tasks">' + tasks([(wname(WMAP[x], lang), f"{r0}{pre}kak-napisat/{x}/") for x in GUIDE_WORKS]) + "</div></section>" + g.form_block(lang)
    b.page(lang, "kak-napisat/", f"{l['guides']} | {g.BRAND}", l["guides"], body, [(l["guides"], "kak-napisat/")], alt={x: "kak-napisat/" for x in L}, keep_index=True)
    for x in GUIDE_WORKS:
        w = WMAP[x]
        path = f"kak-napisat/{x}/"
        r = b.rel(lang, path)
        h1 = {"ru": f"Как написать: {lw(w['ru'])}", "kk": f"{w['kk']}: қалай жазу керек", "en": f"How to write a {w['en'].lower()}"}[lang]
        body = (f'{g.page_hero(lang, l["guides"], h1, w[{"ru": "ru_d", "kk": "kk_d", "en": "en_d"}[lang]], h1)}<section class="wrap sec"><div class="tasks">'
                + tasks([(gd[lang][0], f"{r}{pre}kak-napisat/{x}/{gd['slug']}/") for gd in GUIDES]) + f'</div></section>{g.form_block(lang, w["svc"])}')
        b.page(lang, path, f"{h1} | {g.BRAND}", h1, body, [(l["guides"], "kak-napisat/"), (wname(w, lang), path)], alt={y: path for y in L}, keep_index=True)


# ---------------------------------------------------------------- вузы
UNI_WORKS = ["kursovaya-rabota", "diplomnaya-rabota", "vkr", "magisterskaya-dissertatsiya", "otchet-po-praktike", "referat", "kontrolnaya-rabota", "nauchnaya-statya"]


def unis(slug_ru):
    out, seen = [], set()
    for c in seo_geo.CITIES:
        for u in c[5]:
            out.append(dict(name=u, city=c[0], city_ru=c[1], v=c[2], city_kk=c[3], loc_kk=c[4], kz=True))
    for c in seo_ru.RCITIES:
        for u in c[3]:
            out.append(dict(name=u, city=c[0], city_ru=c[1], v=c[2], kz=False))
    for u in out:
        s = slug_ru(u["name"])
        if s in seen:
            s = f"{s}-{u['city']}"
        seen.add(s)
        u["slug"] = s
    return out


def city_en(slug):
    return "-".join(p.capitalize() for p in slug.split("-"))


def uni_pages(b, u, lang):
    g, l = b.g, L[lang]
    pre = g.PREFIX[lang]
    path = f"vuzy/{u['slug']}/"
    r = b.rel(lang, path)
    n, cn = u["name"], u["city_ru"]
    langs = ("ru", "kk", "en") if u["kz"] else ("ru",)
    alt = {x: path for x in langs}
    wl = [(wname(WMAP[x], lang), f"{r}{pre}vuzy/{u['slug']}/{x}/") for x in UNI_WORKS]
    if lang == "ru":
        h1 = f"Помощь студентам {n} ({cn})"
        lead = (f"Курсовые, дипломы и ВКР, магистерские диссертации, отчёты по практике и статьи для студентов и магистрантов {n}. "
                f"Оформляем по методичкам кафедр, работаем онлайн {u['v']} и дистанционно.")
        q = [(f"Вы связаны с {n}?", f"Нет. Мы независимый сервис консультаций и не представляем {n}. Работаем по вашему заданию и методичке кафедры."),
             ("Знаете требования моей кафедры?", "Пришлите методичку или пример оформления — сделаем строго по ним, правки бесплатно до сдачи."),
             ("Как начать?", "Напишите в WhatsApp или Telegram тему, вид работы и срок — ответим за 15 минут с ценой.")]
    elif lang == "kk":
        h1 = f"{n} студенттеріне көмек ({u['city_kk']})"
        lead = f"{n} студенттері мен магистранттарына курстық, дипломдық жұмыстар, магистрлік диссертациялар, практика есептері мен мақалалар. Кафедраның әдістемелік нұсқауы бойынша, онлайн."
        q = [(f"Сіздер {n} құрамындасыздар ма?", f"Жоқ. Біз тәуелсіз кеңес беру сервисіміз, {n} атынан әрекет етпейміз. Сіздің тапсырмаңыз бен кафедра нұсқауы бойынша жұмыс істейміз."),
             ("Кафедра талаптарын білесіздер ме?", "Әдістемелік нұсқауды немесе рәсімдеу үлгісін жіберіңіз — дәл соларға сай орындаймыз."),
             ("Қалай бастаймыз?", "WhatsApp немесе Telegram-ға тақырыпты, жұмыс түрін және мерзімді жазыңыз — 15 минутта бағасымен жауап береміз.")]
    else:
        h1 = f"Help for {n} students ({city_en(u['city'])})"
        lead = f"Coursework, theses, master's dissertations, internship reports and papers for students of {n}, formatted to your department's guidelines. Online."
        q = [(f"Are you affiliated with {n}?", f"No. We are an independent consulting service and do not represent {n}."),
             ("Do you know my department's requirements?", "Send your guidelines or a formatting sample and we follow them exactly."),
             ("How do I start?", "Message us on WhatsApp or Telegram with the topic, work type and deadline — we reply within 15 minutes.")]
    faq, fs = g.faq_block(lang, q)
    city_link = f"{r}{pre}goroda/{u['city']}/" if (lang != "en") else f"{r}en/goroda/{u['city']}/"
    body = (f'{g.page_hero(lang, l["vuz"], h1, lead, h1)}{g.guarantees_block(lang, compact=True)}'
            + sec(l["works"], n, f'<div class="tasks">{tasks(wl)}</div>') + g.form_block(lang) + faq + seo_q.block(lang, seo_q.uni(u, lang))
            + f'<section class="wrap sec"><div class="chips">{chips([(cn if lang == "ru" else u.get("city_kk", cn) if lang == "kk" else city_en(u["city"]), city_link), (l["vuz"], f"{r}{pre}vuzy/")])}</div></section>')
    org = dict(g.ORG, areaServed={"@type": "City", "name": cn})
    b.page(lang, path, f"{h1} | {g.BRAND}", f"{h1}. {lead}"[:200], body, [(l["vuz"], "vuzy/"), (n, path)], schema=[org, fs], alt=alt, ctx=h1,
           kw=seo_q.uni(u, lang), keep_index=True)
    for x in UNI_WORKS:
        w = WMAP[x]
        p2 = f"vuzy/{u['slug']}/{x}/"
        r2 = b.rel(lang, p2)
        wn = wname(w, lang)
        if lang == "ru":
            h = f"{w['ru']} для студентов {n} ({cn})"
            ld = f"{w['ru_d']}. Помогаем студентам {n} ({cn}) с {w['ru_i']}: по методичке кафедры, с объяснением и бесплатными правками. От {g.money(w['price'])}, срок от {w['days']} дн."
        elif lang == "kk":
            h = f"{n} ({u['city_kk']}) студенттеріне: {lw(wn)}"
            ld = f"{w['kk_d']}. {n} студенттеріне кафедра нұсқауы бойынша, түсіндірмесімен және тегін түзетулермен көмектесеміз. {g.money(w['price'])} бастап."
        else:
            h = f"{wn} help for {n} students ({city_en(u['city'])})"
            ld = f"{w['en_d']}. We help {n} students following the department's guidelines, with explanations and free revisions. From {g.money(w['price'])}."
        others = [(wname(WMAP[y], lang), f"{r2}{pre}vuzy/{u['slug']}/{y}/") for y in UNI_WORKS if y != x]
        subj_links = [(h1_ws(w, s, lang), f"{r2}{pre}raboty/{x}/{s['slug']}/") for s in SUBJECTS[(len(u['slug']) * 5) % 100:][:8] if allowed(w, s)]
        body = (f'{g.page_hero(lang, n, h, ld, h, b.facts(lang, w["price"], w["days"], w["pages"]))}{g.guarantees_block(lang, compact=True)}'
                + sec(l["incl"], h, ul([L[lang]["gost"], L[lang]["plag"], L[lang]["edits"], L[lang]["expl"]]))
                + g.form_block(lang, w["svc"]) + g.steps_block(lang) + seo_q.block(lang, seo_q.uni(u, lang, w))
                + f'<section class="wrap sec"><p class="kicker">{E(n)}</p><div class="chips">{chips(others)}</div></section>'
                + f'<section class="wrap sec"><p class="kicker">{E(l["subjects"])}</p><div class="chips">{chips(subj_links)}</div></section>' + g.cta_band(lang, h))
        b.page(lang, p2, f"{h} | {g.BRAND}", f"{h}. {ld}"[:200], body, [(l["vuz"], "vuzy/"), (n, path), (wn, p2)],
               schema=[b.service_schema(h, ld, w["price"], {"@type": "City", "name": cn})], alt={y: p2 for y in langs}, ctx=h,
               kw=seo_q.uni(u, lang, w))


def uni_index(b, lang, ul_):
    g, l = b.g, L[lang]
    pre = g.PREFIX[lang]
    r = b.rel(lang, "vuzy/")
    lst = [u for u in ul_ if u["kz"] or lang == "ru"]
    by = {}
    for u in lst:
        by.setdefault((u["city_ru"] if lang == "ru" else u.get("city_kk") if lang == "kk" else city_en(u["city"])), []).append(u)
    blocks = "".join(f'<h3 class="h3">{E(c)}</h3><div class="tasks">' + tasks([(u["name"], f"{r}{pre}vuzy/{u['slug']}/") for u in us]) + "</div>" for c, us in by.items())
    h1 = {"ru": f"Вузы Казахстана, России и СНГ: {len(lst)} университетов", "kk": f"Қазақстан ЖОО: {len(lst)} университет", "en": f"Universities in Kazakhstan: {len(lst)}"}[lang]
    body = f'{g.page_hero(lang, l["vuz"], h1, h1)}<section class="wrap sec">{blocks}</section>{g.form_block(lang)}'
    b.page(lang, "vuzy/", f"{h1} | {g.BRAND}", h1, body, [(l["vuz"], "vuzy/")], alt={x: "vuzy/" for x in L}, keep_index=True)


# ---------------------------------------------------------------- города × доп. работы
CITY_EXTRA = ["kursovoy-proekt", "diplomnyy-proekt", "referat", "esse", "doklad", "kontrolnaya-rabota", "laboratornaya-rabota", "rgr", "reshenie-zadach",
              "tezisy", "nir", "prezentatsiya", "biznes-plan"]


def city_work(b, c, w, lang, kz):
    g, l = b.g, L[lang]
    pre = g.PREFIX[lang]
    path = f"goroda/{c['slug']}/{w['slug']}/"
    r = b.rel(lang, path)
    us = c["unis"]
    wn = wname(w, lang)
    if lang == "ru":
        h = f"{w['ru']} {c['v']}"
        ld = f"{w['ru_d']}. Для студентов {c['v']} ({', '.join(us[:3])} и других вузов и колледжей): по методичке, с объяснением. От {g.money(w['price'])}, срок от {w['days']} дн."
    elif lang == "kk":
        h = f"{c['loc_kk']} {lw(wn)}: көмек және кеңес"
        ld = f"{w['kk_d']}. {c['loc_kk']} оқитын студенттерге ({', '.join(us[:3])} және басқа ЖОО мен колледждер): әдістемелік нұсқау бойынша, түсіндірмесімен. {g.money(w['price'])} бастап."
    else:
        h = f"{wn} help in {city_en(c['slug'])}"
        ld = f"{w['en_d']}. For students in {city_en(c['slug'])} ({', '.join(us[:3])} and others), following your guidelines. From {g.money(w['price'])}."
    q = {"ru": [(f"Сколько стоит {lw(w['ru'])} {c['v']}?", f"От {g.money(w['price'])}. Точную цену назовём бесплатно за 15 минут после просмотра задания."),
                (f"Учитываете требования {us[0]}?", "Да, пришлите методичку кафедры — оформим строго по ней.")],
         "kk": [(f"{h} қанша тұрады?", f"{g.money(w['price'])} бастап. Тапсырманы көрген соң нақты бағаны 15 минутта тегін айтамыз."),
                (f"{us[0]} талаптарын ескересіздер ме?", "Иә, кафедраның әдістемелік нұсқауын жіберіңіз — соған сай рәсімдейміз.")],
         "en": [(f"How much does it cost in {city_en(c['slug'])}?", f"From {g.money(w['price'])}. We quote an exact price free within 15 minutes."),
                (f"Do you follow {us[0]} requirements?", "Yes, send your department's guidelines and we follow them.")]}[lang]
    faq, fs = g.faq_block(lang, q)
    others = [(wname(WMAP[y], lang), f"{r}{pre}goroda/{c['slug']}/{y}/") for y in c["works"] if y != w["slug"]]
    subj_links = [(h1_ws(w, s, lang), f"{r}{pre}raboty/{w['slug']}/{s['slug']}/") for s in SUBJECTS if allowed(w, s)][(c["i"] * 4) % 40:][:8]
    body = (f'{g.page_hero(lang, c["name_" + lang], h, ld, h, b.facts(lang, w["price"], w["days"], w["pages"]))}{g.guarantees_block(lang, compact=True)}'
            + sec(l["vuz"], c["name_" + lang], ul(us)) + g.form_block(lang, w["svc"]) + g.steps_block(lang) + faq + seo_q.block(lang, seo_q.city(c, w, lang))
            + f'<section class="wrap sec"><p class="kicker">{E(c["name_" + lang])}</p><div class="chips">{chips(others)}<a class="chip" href="{r}{pre}goroda/{c["slug"]}/">{E(c["name_" + lang])}</a></div></section>'
            + f'<section class="wrap sec"><p class="kicker">{E(l["subjects"])}</p><div class="chips">{chips(subj_links)}</div></section>' + g.cta_band(lang, h))
    alt = {"ru": path}
    if kz:
        alt = {"en": path} if w["slug"] not in CITY_EXTRA else {"ru": path, "kk": path, "en": path}
    b.page(lang, path, f"{h} — от {g.money(w['price'])} | {g.BRAND}" if lang == "ru" else f"{h} | {g.BRAND}", ld[:158], body,
           [({"ru": "Города", "kk": "Қалалар", "en": "Cities"}[lang], "goroda/" if kz else "rossiya/"), (c["name_" + lang], f"goroda/{c['slug']}/"), (wn, path)],
           schema=[b.service_schema(h, ld, w["price"], {"@type": "City", "name": c["name_ru"]}), fs], alt=alt, ctx=h,
           kw=seo_q.city(c, w, lang))


def en_city_hub(b, c):
    g, l = b.g, L["en"]
    path = f"goroda/{c['slug']}/"
    r = b.rel("en", path)
    h1 = f"Academic help in {city_en(c['slug'])}: coursework, theses, dissertations"
    lead = f"Coursework, theses, master's and PhD dissertations, papers and assignments for students in {city_en(c['slug'])}: {', '.join(c['unis'][:4])}. Online, in English, Russian or Kazakh."
    body = (f'{g.page_hero("en", city_en(c["slug"]), h1, lead, h1)}'
            + sec(l["works"], city_en(c["slug"]), f'<div class="tasks">{tasks([(w["en"], f"{r}en/goroda/{c["slug"]}/{w["slug"]}/") for w in WORKS])}</div>')
            + sec(l["vuz"], city_en(c["slug"]), ul(c["unis"])) + g.form_block("en") + g.cta_band("en", h1))
    b.page("en", path, f"{h1} | {g.BRAND}", lead[:158], body, [("Cities", "goroda/"), (city_en(c["slug"]), path)], alt={"ru": path, "kk": path, "en": path}, ctx=h1, keep_index=True)


def en_city_index(b, cs):
    g = b.g
    r = b.rel("en", "goroda/")
    h1 = "Academic help across Kazakhstan"
    body = f'{g.page_hero("en", "Cities", h1, h1)}<section class="wrap sec"><div class="tasks">' + tasks([(city_en(c["slug"]), f"{r}en/goroda/{c['slug']}/") for c in cs]) + f'</div></section>{g.form_block("en")}'
    b.page("en", "goroda/", f"{h1} | {g.BRAND}", h1, body, [("Cities", "goroda/")], alt={"ru": "goroda/", "kk": "goroda/", "en": "goroda/"}, keep_index=True)


# ---------------------------------------------------------------- сборка
def build(g):
    global slug_ru
    slug_ru = g.slug_ru
    b = B(g)
    for lang in ("ru", "kk", "en"):
        works_index(b, lang)
        subjects_index(b, lang)
        for w in WORKS:
            work_hub(b, w, lang)
        for s in SUBJECTS:
            subject_hub(b, s, lang)
        for wi, w in enumerate(WORKS):
            for s in SUBJECTS:
                if allowed(w, s):
                    work_subject(b, w, s, lang, wi)
        topic_hubs(b, lang)
        for ti, tk in enumerate(TOPIC_KINDS):
            for s in SUBJECTS:
                topic_page(b, tk, s, lang, ti * 5 + SUBJECTS.index(s))
        guide_hubs(b, lang)
        for x in GUIDE_WORKS:
            for gd in GUIDES:
                guide_page(b, WMAP[x], gd, lang)
    ul_ = unis(g.slug_ru)
    for lang in ("ru", "kk", "en"):
        uni_index(b, lang, ul_)
        for u in ul_:
            if u["kz"] or lang == "ru":
                uni_pages(b, u, lang)
    kzc = [dict(slug=c[0], name_ru=c[1], v=c[2], name_kk=c[3], loc_kk=c[4], name_en=city_en(c[0]), unis=c[5], i=i) for i, c in enumerate(seo_geo.CITIES)]
    ruc = [dict(slug=c[0], name_ru=c[1], v=c[2], unis=c[3], i=i + 20) for i, c in enumerate(seo_ru.RCITIES)]
    for c in kzc:
        c["works"] = CITY_EXTRA
        for x in CITY_EXTRA:
            city_work(b, c, WMAP[x], "ru", True)
            city_work(b, c, WMAP[x], "kk", True)
    for c in ruc:
        c["works"] = CITY_EXTRA
        for x in CITY_EXTRA:
            city_work(b, c, WMAP[x], "ru", False)
    en_city_index(b, kzc)
    for c in kzc:
        c["works"] = [w["slug"] for w in WORKS]
        en_city_hub(b, c)
        for w in WORKS:
            city_work(b, c, w, "en", True)
    print(f"[seo_big] страниц: {b.n}")


# ---------------------------------------------------------------- База тем
GSLUG = {"econ": "ekonomika-upravlenie", "law": "pravo-yurisprudentsiya", "hum": "gumanitarnye-nauki", "ped": "pedagogika-obrazovanie", "med": "meditsina-zdorove",
         "nat": "estestvennye-nauki", "tech": "tehnicheskie-spetsialnosti", "it": "it-programmirovanie", "art": "dizayn-arhitektura", "agro": "agrarnye-nauki"}
PER_STYLE = {"ru": 16, "kk": 12, "en": 10}
STYLE_WORK = {"kurs": "kursovaya-rabota", "diplom": "diplomnaya-rabota", "mag": "magisterskaya-dissertatsiya", "ref": "referat", "esse": "esse"}
BT = {"ru": ("База тем", "темы курсовых, дипломных, ВКР, магистерских, рефератов и эссе"),
      "kk": ("Тақырыптар базасы", "курстық, дипломдық, магистрлік жұмыстар, рефераттар мен эсселер тақырыптары"),
      "en": ("Topic database", "coursework, thesis, dissertation, research paper and essay topics")}
TOTAL = {"ru": set(), "kk": set(), "en": set()}


def base_subject(b, s, lang):
    g, l, i = b.g, L[lang], LI[lang]
    path = f"baza-tem/{s['slug']}/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    n = PER_STYLE[lang]
    secs, count, allt = "", 0, []
    for k, tk in enumerate(TOPIC_KINDS):
        lst = topics(s, tk[1], lang, n, shift=SUBJECTS.index(s) * 3 + k)
        allt += lst
        count += len(lst)
        TOTAL[lang].update(lst)
        w = WMAP[STYLE_WORK[tk[1]]]
        name = tk[2 + i] if lang != "kk" else tk[3]
        secs += (f'<section class="wrap sec"><p class="kicker">{E(sname(s, lang))}</p><h2 class="h2">{E(name)}</h2><ol class="points">'
                 + "".join(f"<li>{E(x)}</li>" for x in lst)
                 + f'</ol><p class="muted"><a href="{r}{pre}temy/{tk[0]}/{s["slug"]}/">{E(l["all_t"])} →</a> · <a href="{r}{pre}raboty/{w["slug"]}/{s["slug"]}/">{E(h1_ws(w, s, lang))} →</a></p></section>')
        if k == 1:
            secs += g.form_block(lang)
    h1 = {"ru": f"{BT['ru'][0]}: {s['ru']} — {count} тем на 2026–2027 год", "kk": f"{BT['kk'][0]}: {s['kk']} — {count} тақырып (2026–2027)",
          "en": f"{s['en']}: {count} topic ideas for 2026–2027"}[lang]
    lead = {"ru": f"Актуальные темы {s['po']}: курсовые, дипломные и ВКР, магистерские диссертации, рефераты и эссе. Поможем выбрать и адаптировать тему под вашу кафедру, составить план и выполнить работу.",
            "kk": f"«{s['kk']}» бойынша өзекті тақырыптар: курстық, дипломдық, магистрлік жұмыстар, рефераттар мен эсселер. Тақырыпты кафедраңызға бейімдеуге, жоспар құруға және жұмысты орындауға көмектесеміз.",
            "en": f"Current topics in {s['en']}: coursework, theses, master's dissertations, research papers and essays. We help you adapt a topic to your department, outline it and complete the work."}[lang]
    sib = [(sname(x, lang), f"{r}{pre}baza-tem/{x['slug']}/") for x in BY_G[s["g"]] if x is not s]
    body = (f'{g.page_hero(lang, BT[lang][0], h1, lead, h1)}{secs}'
            + f'<section class="wrap sec"><p class="kicker">{E(GROUPS[s["g"]][3][i])}</p><div class="chips">{chips(sib)}<a class="chip" href="{r}{pre}baza-tem/{GSLUG[s["g"]]}/">{E(GROUPS[s["g"]][3][i])}</a></div></section>'
            + g.cta_band(lang, h1))
    sch = {"@context": "https://schema.org", "@type": "ItemList", "name": h1, "numberOfItems": count,
           "itemListElement": [{"@type": "ListItem", "position": q + 1, "name": x} for q, x in enumerate(allt)]}
    b.page(lang, path, f"{h1} | {g.BRAND}", f"{h1}. {lead}"[:200], body, [(BT[lang][0], "baza-tem/"), (GROUPS[s["g"]][3][i], f"baza-tem/{GSLUG[s['g']]}/"), (sname(s, lang), path)],
           schema=[sch], alt={x: path for x in L}, ctx=h1, kw=[f"темы {x} {s['po']}" for x in ("курсовых", "дипломных", "вкр", "магистерских", "рефератов")] if lang == "ru" else None, keep_index=True)
    return count


def base_group(b, gk, lang, counts):
    g, i = b.g, LI[lang]
    path = f"baza-tem/{GSLUG[gk]}/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    gn = GROUPS[gk][3][i]
    subs = BY_G[gk]
    tot = sum(counts[s["slug"]] for s in subs)
    cards = "".join(f'<div class="sec"><h3 class="h3"><a href="{r}{pre}baza-tem/{s["slug"]}/">{E(sname(s, lang))} · {counts[s["slug"]]}</a></h3>{ul(topics(s, "diplom", lang, 4, shift=7))}</div>' for s in subs)
    h1 = {"ru": f"Темы по направлению «{gn}»: {tot} тем", "kk": f"«{gn}» бағыты бойынша тақырыптар: {tot}", "en": f"{gn}: {tot} topic ideas"}[lang]
    body = f'{g.page_hero(lang, BT[lang][0], h1, BT[lang][1], h1)}<section class="wrap sec">{cards}</section>{g.form_block(lang)}'
    b.page(lang, path, f"{h1} | {g.BRAND}", f"{h1}: {BT[lang][1]}."[:200], body, [(BT[lang][0], "baza-tem/"), (gn, path)], alt={x: path for x in L}, keep_index=True)
    return tot


def base_index(b, lang, gtot):
    g, i = b.g, LI[lang]
    path = "baza-tem/"
    r, pre = b.rel(lang, path), g.PREFIX[lang]
    tot = sum(gtot.values())
    blocks = "".join(f'<h3 class="h3"><a href="{r}{pre}baza-tem/{GSLUG[gk]}/">{E(GROUPS[gk][3][i])} · {gtot[gk]}</a></h3><div class="chips">'
                     + chips([(sname(s, lang), f"{r}{pre}baza-tem/{s['slug']}/") for s in subs]) + "</div>" for gk, subs in BY_G.items())
    h1 = {"ru": f"База тем: {tot:,} тем по {len(SUBJECTS)} предметам".replace(",", " "), "kk": f"Тақырыптар базасы: {len(SUBJECTS)} пән бойынша {tot:,} тақырып".replace(",", " "),
          "en": f"Topic database: {tot:,} ideas across {len(SUBJECTS)} subjects"}[lang]
    lead = {"ru": "Актуальные темы курсовых, дипломных, ВКР, магистерских диссертаций, рефератов и эссе на 2026–2027 учебный год: архитектура и строительство, энергетика, машиностроение, менеджмент, педагогика, право, медицина, IT и другие направления.",
            "kk": "2026–2027 оқу жылына курстық, дипломдық, магистрлік жұмыстар, рефераттар мен эсселердің өзекті тақырыптары: сәулет және құрылыс, энергетика, машина жасау, менеджмент, педагогика, құқық, медицина, IT және басқа бағыттар.",
            "en": "Current coursework, thesis, dissertation, research paper and essay topics for 2026–2027: architecture and construction, energy, mechanical engineering, management, education, law, medicine, IT and more."}[lang]
    body = f'{g.page_hero(lang, BT[lang][0], h1, lead, h1)}<section class="wrap sec">{blocks}</section>{g.form_block(lang)}{g.cta_band(lang, h1)}'
    b.page(lang, path, f"{h1} | {g.BRAND}", lead[:200], body, [(BT[lang][0], path)], alt={x: path for x in L}, keep_index=True)


def build_base(g):
    b = B(g)
    for lang in ("ru", "kk", "en"):
        counts = {s["slug"]: base_subject(b, s, lang) for s in SUBJECTS}
        gtot = {gk: base_group(b, gk, lang, counts) for gk in BY_G}
        base_index(b, lang, gtot)
    print(f"[baza-tem] страниц: {b.n}; уникальных тем: ru {len(TOTAL['ru'])}, kk {len(TOTAL['kk'])}, en {len(TOTAL['en'])}")
