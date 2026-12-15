"""Страницы по городам Казахстана (RU + KK): хаб города + услуга×город.
Запросы «курсовая на заказ Астана», «дипломная работа Караганда», «Өскеменде курстық жұмыс» — конкуренция в разы ниже,
чем у общих «заказать курсовую», и сюда почти не заходят крупные российские биржи."""
from html import escape as E
import seo_q

# slug, ru, «в …», kk, kk-местный падеж, вузы
CITIES = [
    ("astana", "Астана", "в Астане", "Астана", "Астанада",
     ["ЕНУ им. Л. Н. Гумилёва", "КАТУ им. С. Сейфуллина", "Astana IT University", "Назарбаев Университет", "Медицинский университет Астана", "Esil University"]),
    ("almaty", "Алматы", "в Алматы", "Алматы", "Алматыда",
     ["КазНУ им. аль-Фараби", "Satbayev University", "КБТУ", "КазНПУ им. Абая", "Университет Нархоз", "AlmaU", "МУИТ", "КазНМУ им. Асфендиярова"]),
    ("shymkent", "Шымкент", "в Шымкенте", "Шымкент", "Шымкентте",
     ["ЮКУ им. М. Ауэзова", "ЮКМА", "Университет Мирас", "ЮКПУ"]),
    ("karaganda", "Караганда", "в Караганде", "Қарағанды", "Қарағандыда",
     ["КарУ им. Е. А. Букетова", "КарТУ им. А. Сагинова", "МУК", "Карагандинский университет Казпотребсоюза"]),
    ("aktobe", "Актобе", "в Актобе", "Ақтөбе", "Ақтөбеде",
     ["АРУ им. К. Жубанова", "ЗКМУ им. М. Оспанова", "Балтийская академия (Актобе)"]),
    ("taraz", "Тараз", "в Таразе", "Тараз", "Таразда",
     ["ТарРУ им. М. Х. Дулати", "Таразский инновационно-гуманитарный университет"]),
    ("pavlodar", "Павлодар", "в Павлодаре", "Павлодар", "Павлодарда",
     ["Торайгыров университет", "Alkey Margulan University", "Инновационный Евразийский университет"]),
    ("ust-kamenogorsk", "Усть-Каменогорск", "в Усть-Каменогорске", "Өскемен", "Өскеменде",
     ["ВКТУ им. Д. Серикбаева", "ВКУ им. С. Аманжолова", "Казахстанско-Американский свободный университет"]),
    ("semey", "Семей", "в Семее", "Семей", "Семейде",
     ["Университет имени Шакарима", "Медицинский университет Семей", "Alikhan Bokeikhan University"]),
    ("atyrau", "Атырау", "в Атырау", "Атырау", "Атырауда",
     ["Атырауский университет им. Х. Досмухамедова", "Атырауский университет нефти и газа им. С. Утебаева"]),
    ("kostanay", "Костанай", "в Костанае", "Қостанай", "Қостанайда",
     ["КРУ им. А. Байтурсынова", "Костанайский инженерно-экономический университет", "Костанайская академия МВД"]),
    ("kyzylorda", "Кызылорда", "в Кызылорде", "Қызылорда", "Қызылордада",
     ["Кызылординский университет им. Коркыт Ата", "Университет «Болашак» (Кызылорда)"]),
    ("uralsk", "Уральск", "в Уральске", "Орал", "Оралда",
     ["ЗКУ им. М. Утемисова", "ЗКАТУ им. Жангир хана", "ЗКИТУ"]),
    ("petropavlovsk", "Петропавловск", "в Петропавловске", "Петропавл", "Петропавлда",
     ["СКУ им. М. Козыбаева"]),
    ("aktau", "Актау", "в Актау", "Ақтау", "Ақтауда",
     ["Каспийский университет технологий и инжиниринга им. Ш. Есенова", "Каспийский общественный университет"]),
    ("temirtau", "Темиртау", "в Темиртау", "Теміртау", "Теміртауда",
     ["Карагандинский индустриальный университет"]),
    ("turkestan", "Туркестан", "в Туркестане", "Түркістан", "Түркістанда",
     ["МКТУ им. Х. А. Ясави"]),
    ("kokshetau", "Кокшетау", "в Кокшетау", "Көкшетау", "Көкшетауда",
     ["Кокшетауский университет им. Ш. Уалиханова", "Университет Абая Мырзахметова"]),
    ("taldykorgan", "Талдыкорган", "в Талдыкоргане", "Талдықорған", "Талдықорғанда",
     ["Жетысуский университет им. И. Жансугурова"]),
    ("ekibastuz", "Экибастуз", "в Экибастузе", "Екібастұз", "Екібастұзда",
     ["Экибастузский инженерно-технический институт им. К. Сатпаева"]),
]

EN_CITY = {"astana": "Astana", "almaty": "Almaty", "shymkent": "Shymkent", "karaganda": "Karaganda", "aktobe": "Aktobe", "taraz": "Taraz",
           "pavlodar": "Pavlodar", "ust-kamenogorsk": "Ust-Kamenogorsk (Oskemen)", "semey": "Semey", "atyrau": "Atyrau", "kostanay": "Kostanay",
           "kyzylorda": "Kyzylorda", "uralsk": "Uralsk (Oral)", "petropavlovsk": "Petropavlovsk", "aktau": "Aktau", "temirtau": "Temirtau",
           "turkestan": "Turkestan", "kokshetau": "Kokshetau", "taldykorgan": "Taldykorgan", "ekibastuz": "Ekibastuz"}


def _nm(lang, c):
    return c[1] if lang == "ru" else c[3] if lang == "kk" else EN_CITY[c[0]]


def _sv(g, lang, s):
    return CSVC[s][0] if lang == "ru" else CSVC[s][2].capitalize() if lang == "kk" else g.SVC[s]["en"]["name"]


# услуги для городов: ru-заголовок, ключевые запросы (без города), kk-заголовок (после местного падежа)
CSVC = {
    "kursovaya": ("Помощь с курсовой работой", ["курсовая на заказ", "заказать курсовую", "курсовая работа", "курсовой проект", "помощь с курсовой"],
                  "курстық жұмыс пен жобаға көмек", ["курстық жұмыс", "курстық жоба", "курстық жұмысқа тапсырыс"]),
    "vkr-diplom": ("Помощь с дипломной работой и ВКР", ["дипломная работа на заказ", "заказать диплом", "дипломная работа", "ВКР", "дипломный проект"],
                   "дипломдық жұмысқа көмек", ["дипломдық жұмыс", "бітіру жұмысы", "дипломдық жоба"]),
    "dissertatsiya": ("Помощь с магистерской и PhD-диссертацией", ["магистерская диссертация", "диссертация на заказ", "PhD диссертация", "магистерская работа"],
                      "магистрлік және PhD диссертацияға көмек", ["магистрлік диссертация", "PhD диссертация"]),
    "nauchnaya-statya": ("Научная статья и публикация в Scopus и ККСОН", ["научная статья на заказ", "публикация в Scopus", "статья ККСОН", "статья для магистранта"],
                         "ғылыми мақала және Scopus, ҚҒСБК-да жариялау", ["ғылыми мақала", "Scopus жариялау"]),
    "zadaniya": ("Помощь с РГР, контрольными и лабораторными", ["РГР на заказ", "контрольная работа на заказ", "лабораторная работа", "решение задач"],
                 "ЕГЖ, бақылау және зертханалық жұмыстарға көмек", ["ЕГЖ", "бақылау жұмысы", "зертханалық жұмыс"]),
    "otchet-po-praktike": ("Отчёт по практике", ["отчет по практике на заказ", "отчет по преддипломной практике", "дневник практики"],
                           "практика бойынша есеп", ["практика есебі", "диплом алды практика"]),
    "chertezhi": ("Чертежи в КОМПАС и AutoCAD", ["чертежи на заказ", "чертеж в компасе", "чертежи autocad", "курсовой проект с чертежами"],
                  "КОМПАС және AutoCAD сызбалары", ["сызба", "КОМПАС сызба"]),
    "antiplagiat": ("Проверка на антиплагиат и повышение оригинальности", ["проверка на антиплагиат", "повысить оригинальность", "антиплагиат курсовой"],
                    "антиплагиатқа тексеру және түпнұсқалықты арттыру", ["антиплагиат", "түпнұсқалық"]),
    "povyshenie-originalnosti": ("Повышение оригинальности текста", ["повысить оригинальность", "поднять антиплагиат", "повышение уникальности текста"],
                                 "мәтін түпнұсқалығын арттыру", ["түпнұсқалықты арттыру", "антиплагиат"]),
    "snizhenie-ii": ("Переработка текста после нейросети", ["снизить процент ии", "убрать ии из текста", "проверка на нейросеть"],
                     "нейрожелі мәтінін өңдеу", ["ЖИ көрсеткішін төмендету", "ЖИ тексеру"]),
    "podgotovka-k-zashchite": ("Подготовка к защите диплома", ["презентация к диплому", "доклад на защиту", "подготовка к защите"],
                               "дипломды қорғауға дайындық", ["қорғауға презентация", "қорғау баяндамасы"]),
    "programmirovanie": ("Программирование, ПЛК и микроконтроллеры", ["программирование на заказ", "курсовая по программированию", "ПЛК CODESYS"],
                         "бағдарламалау, PLC және микроконтроллерлер", ["бағдарламалау", "PLC"]),
}

NEAR = {  # соседние города для перелинковки
    "astana": ["karaganda", "kokshetau", "pavlodar", "temirtau"], "almaty": ["taldykorgan", "taraz", "shymkent", "astana"],
    "shymkent": ["turkestan", "taraz", "kyzylorda", "almaty"], "karaganda": ["temirtau", "astana", "pavlodar", "ekibastuz"],
    "aktobe": ["uralsk", "kostanay", "atyrau", "aktau"], "taraz": ["shymkent", "almaty", "turkestan"],
    "pavlodar": ["ekibastuz", "semey", "astana", "karaganda"], "ust-kamenogorsk": ["semey", "pavlodar", "astana"],
    "semey": ["ust-kamenogorsk", "pavlodar", "ekibastuz"], "atyrau": ["aktau", "uralsk", "aktobe"],
    "kostanay": ["petropavlovsk", "aktobe", "kokshetau"], "kyzylorda": ["turkestan", "shymkent", "aktobe"],
    "uralsk": ["aktobe", "atyrau", "aktau"], "petropavlovsk": ["kokshetau", "kostanay", "astana"],
    "aktau": ["atyrau", "uralsk", "aktobe"], "temirtau": ["karaganda", "astana"], "turkestan": ["shymkent", "kyzylorda", "taraz"],
    "kokshetau": ["astana", "petropavlovsk", "kostanay"], "taldykorgan": ["almaty", "ust-kamenogorsk"], "ekibastuz": ["pavlodar", "karaganda", "astana"],
}


def lc(s):
    return s[:1].lower() + s[1:]


def build(g):
    """g — модуль gen (его функции page, form_block, … и данные)."""
    C = {c[0]: c for c in CITIES}
    ALT3 = lambda path: {"ru": path, "kk": path, "en": path}
    for lang in ("ru", "kk", "en"):
        t, pre = g.T[lang], g.PREFIX[lang]
        # индекс городов
        r = "../" if lang == "ru" else "../../"
        cards = "".join(f'<a class="task" href="{r}{pre}goroda/{c[0]}/">{E(_nm(lang, c))}</a>' for c in CITIES)
        h1 = {"ru": "Помощь студентам по городам Казахстана", "kk": "Қазақстан қалалары бойынша студенттерге көмек", "en": "Student help across Kazakhstan’s cities"}[lang]
        lead = {"ru": "Работаем онлайн со студентами и магистрантами всех вузов Казахстана: курсовые, дипломы, диссертации, статьи, чертежи — по методичке вашей кафедры.",
                "kk": "Қазақстанның барлық ЖОО студенттерімен онлайн жұмыс істейміз: курстық, дипломдық, диссертация, мақала, сызба — кафедраңыздың нұсқаулығы бойынша.",
                "en": "We work online with students and researchers of every university in Kazakhstan: coursework, theses, dissertations, papers and CAD drawings — to your department’s guidelines."}[lang]
        body = f'{g.page_hero(lang, t["services"], h1, lead, h1)}<section class="wrap sec"><div class="tasks">{cards}</div></section>{g.form_block(lang)}'
        g.page(lang, "goroda/", f"{h1} — {g.BRAND}", lead[:158], body, crumbs=[(h1, "goroda/")], alt=ALT3("goroda/"))
        for c in CITIES:
            slug, ru, v, kkn, loc, unis = c
            cname = _nm(lang, c)
            unis_s = ", ".join(unis)
            # ---- хаб города
            r = "../../" if lang == "ru" else "../../../"
            svc_links = "".join(f'<a class="task" href="{r}{pre}goroda/{slug}/{s}/">{E(_sv(g, lang, s))}</a>' for s in CSVC)
            uni_li = "".join(f"<li>{E(u)}</li>" for u in unis)
            near = "".join(f'<a class="chip" href="{r}{pre}goroda/{n}/">{E(_nm(lang, C[n]))}</a>' for n in NEAR.get(slug, []))
            if lang == "en":
                h1 = f"Student help in {cname}: coursework, theses, dissertations"
                lead = (f"Coursework, bachelor’s and master’s theses, PhD dissertations, research papers, internship reports and CAD drawings for students in {cname}. "
                        "We follow your department’s guidelines, work online and you pay in stages. We reply within 15 minutes.")
                faq_q = [(f"Do you work with students of {unis[0]}?", f"Yes. We help students of universities in {cname}: {unis_s}. Formatting follows your department’s requirements."),
                         ("Do I need to come in person?", "No, everything is online: send your task via WhatsApp or Telegram and receive the work in stages with free revisions."),
                         ("Do you work in English?", "Yes — in English, Russian and Kazakh.")]
            elif lang == "ru":
                h1 = f"Помощь студентам {v}: курсовые, дипломы, диссертации"
                lead = (f"Курсовые, дипломные, магистерские диссертации, статьи, отчёты по практике и чертежи для студентов {v}. "
                        f"Работаем по методичке вашей кафедры, онлайн, оплата по этапам. Ответим за 15 минут.")
                faq_q = [(f"Работаете со студентами {unis[0]}?", f"Да. Помогаем студентам вузов {v}: {unis_s}. Оформляем по методичке и требованиям вашей кафедры."),
                         ("Нужно ли приезжать лично?", "Нет, всё онлайн: присылаете задание в WhatsApp или Telegram, получаете работу по этапам и правки бесплатно."),
                         ("Пишете на казахском?", "Да, на русском, казахском и английском языках.")]
            else:
                h1 = f"{loc} студенттерге көмек: курстық, дипломдық, диссертация"
                lead = (f"{loc} оқитын студенттер мен магистранттарға курстық, дипломдық жұмыс, диссертация, мақала, практика есебі және сызба бойынша көмек. "
                        "Кафедраңыздың нұсқаулығы бойынша, онлайн, кезең-кезеңмен төлеу. 15 минутта жауап береміз.")
                faq_q = [(f"{unis[0]} студенттерімен жұмыс істейсіз бе?", f"Иә. {loc} ЖОО студенттеріне көмектесеміз: {unis_s}."),
                         ("Жеке келу керек пе?", "Жоқ, бәрі онлайн: тапсырманы WhatsApp немесе Telegram арқылы жібересіз."),
                         ("Қазақ тілінде жазасыздар ма?", "Иә, қазақ, орыс және ағылшын тілдерінде.")]
            faq, fs = g.faq_block(lang, faq_q)
            body = f'''{g.page_hero(lang, cname, h1, lead, h1)}
{g.guarantees_block(lang, compact=True)}
<section class="wrap sec"><p class="kicker">{ {"ru": "Услуги", "kk": "Қызметтер", "en": "Services"}[lang] }</p><h2 class="h2">{E({"ru": "С чем помогаем " + v, "kk": loc + " немен көмектесеміз", "en": "What we help with in " + cname}[lang])}</h2><div class="tasks">{svc_links}</div></section>
<section class="wrap sec"><p class="kicker">{ {"ru": "Вузы", "kk": "ЖОО", "en": "Universities"}[lang] }</p><h2 class="h2">{E({"ru": "Студентам вузов " + v, "kk": loc + " ЖОО студенттеріне", "en": "For students of universities in " + cname}[lang])}</h2><ul class="points">{uni_li}</ul></section>
{g.form_block(lang)}{g.steps_block(lang)}{faq}
{seo_q.block(lang, seo_q.city_hub(lang, cname, v, unis, loc))}
<section class="wrap sec"><p class="kicker">{ {"ru": "Рядом", "kk": "Жақын қалалар", "en": "Nearby cities"}[lang] }</p><div class="chips">{near}</div></section>
{g.cta_band(lang, h1)}'''
            org = dict(g.ORG, areaServed={"@type": "City", "name": ru})
            g.page(lang, f"goroda/{slug}/", f"{h1} | {g.BRAND}", lead[:158], body,
                   crumbs=[({"ru": "Города", "kk": "Қалалар", "en": "Cities"}[lang], "goroda/"), (cname, f"goroda/{slug}/")], schema=[org, fs],
                   alt=ALT3(f"goroda/{slug}/"), ctx=h1,
                   kw=seo_q.city_hub(lang, cname, v, unis, loc))
            # ---- услуга × город
            r = "../../../" if lang == "ru" else "../../../../"
            for s, (ru_h, ru_kw, kk_h, kk_kw) in CSVC.items():
                x = g.SVC[s]
                if lang == "en":
                    en_h = x["en"]["name"]
                    h1 = f"{en_h} in {cname}"
                    lead = (f"{x['en']['short']}. For students in {cname} ({', '.join(unis[:3])} and other universities): following your department’s guidelines, "
                            f"with revisions and explanations. From {g.money(x['price'])}, from {x['days']} days.")
                    pts = "".join(f"<li>{E(p)}</li>" for p in t["incl_yes"])
                    faq_q = [(f"How much does {en_h.lower()} cost in {cname}?", f"From {g.money(x['price'])}. We give the exact price for free after seeing your task and guidelines."),
                             ("How long does it take?", f"Usually from {x['days']} days. Urgent orders are possible — we can start the same day."),
                             (f"Do you follow {unis[0]} requirements?", "Yes. Send us the guidelines — we format strictly to them, revisions are free until submission."),
                             ("Is it confidential?", "Yes. We never share your data or materials with third parties.")]
                    en_kw = [en_h.lower(), en_h.lower() + " help"]
                    kw = [f"{k} {cname}" for k in en_kw]
                    title = f"{h1} — from {g.money(x['price'])} | {g.BRAND}"
                elif lang == "ru":
                    h1 = f"{ru_h} {v}"
                    lead = (f"{x['ru']['short']}. Для студентов {v} ({', '.join(unis[:3])} и других вузов): по методичке кафедры, с правками и объяснением материала. "
                            f"От {g.money(x['price'])}, срок от {x['days']} дн.")
                    pts = "".join(f"<li>{E(p)}</li>" for p in x["ru"]["points"])
                    faq_q = [(f"Сколько стоит {lc(ru_h)} {v}?", f"От {g.money(x['price'])}. Точную цену назовём бесплатно, когда посмотрим задание и методичку."),
                             ("Какие сроки?", f"Обычно от {x['days']} дн. Срочно — тоже возможно, начнём в день обращения."),
                             (f"Учитываете требования {unis[0]}?", "Да. Пришлите методичку или требования кафедры — оформим строго по ним, правки бесплатно до сдачи."),
                             ("Это конфиденциально?", "Да. Ваши данные и материалы не передаём третьим лицам.")]
                    kw = [f"{k} {ru.lower()}" for k in ru_kw] + [f"{k} {v}" for k in ru_kw[:2]]
                    title = f"{ru_h} {v} — от {g.money(x['price'])} | {g.BRAND}"
                else:
                    h1 = f"{loc} {kk_h}"
                    lead = (f"{x['kk']['short']}. {loc} оқитын студенттерге ({', '.join(unis[:3])} және басқа ЖОО): кафедра нұсқаулығы бойынша, түзетулерімен. "
                            f"{g.money(x['price'])} бастап, мерзімі {x['days']} күннен.")
                    pts = "".join(f"<li>{E(p)}</li>" for p in t["incl_yes"])
                    faq_q = [("Қанша тұрады?", f"{g.money(x['price'])} бастап. Нақты бағаны тапсырманы көргеннен кейін тегін айтамыз."),
                             ("Мерзімі қандай?", f"Әдетте {x['days']} күннен. Шұғыл да болады — сол күні бастаймыз."),
                             (f"{unis[0]} талаптарын ескересіздер ме?", "Иә. Кафедраның нұсқаулығын жіберіңіз — соған сай рәсімдейміз, түзету тегін."),
                             ("Құпиялылық сақтала ма?", "Иә. Деректеріңізді үшінші тұлғаларға бермейміз.")]
                    kw = [f"{cname.lower()} {k}" for k in kk_kw]
                    title = f"{h1} — {g.BRAND}"
                faq, fs = g.faq_block(lang, faq_q)
                SQ = seo_q.svc_city(lang, ru_kw if lang == "ru" else kk_kw if lang == "kk" else en_kw, ru if lang == "ru" else cname, v, unis, loc)
                kw = seo_q.uniq(kw + SQ, 25)
                other = "".join(f'<a class="chip" href="{r}{pre}goroda/{slug}/{o}/">{E(_sv(g, lang, o))}</a>' for o in CSVC if o != s)
                near = "".join(f'<a class="chip" href="{r}{pre}goroda/{n}/{s}/">{E(_nm(lang, C[n]))}</a>' for n in NEAR.get(slug, []))
                body = f'''{g.page_hero(lang, cname, h1, lead, h1, g.facts_box(lang, x['price'], x['days']))}
{g.guarantees_block(lang, compact=True)}
<section class="wrap sec"><p class="kicker">{t['included']}</p><h2 class="h2">{t['svc_h']}</h2><ul class="points">{pts}</ul></section>
{g.form_block(lang, s)}
{g.steps_block(lang)}
{faq}
{seo_q.block(lang, SQ)}
<section class="wrap sec"><p class="kicker">{ {"ru": "Ещё " + v, "kk": loc + " тағы", "en": "More in " + cname}[lang] }</p><div class="chips">{other}</div></section>
<section class="wrap sec"><p class="kicker">{ {"ru": "В других городах", "kk": "Басқа қалаларда", "en": "Other cities"}[lang] }</p><div class="chips">{near}<a class="chip" href="{r}{pre}uslugi/{s}/">{ {"ru": "Все города", "kk": "Барлық қалалар", "en": "All cities"}[lang] }</a></div></section>
{g.cta_band(lang, h1)}'''
                sch = {"@context": "https://schema.org", "@type": "Service", "name": h1, "description": lead[:300], "areaServed": {"@type": "City", "name": ru},
                       "provider": {"@type": "ProfessionalService", "name": g.BRAND, "url": g.BASE}, "offers": g.offer(x["price"])}
                g.page(lang, f"goroda/{slug}/{s}/", title, lead[:158], body,
                       crumbs=[({"ru": "Города", "kk": "Қалалар", "en": "Cities"}[lang], "goroda/"), (cname, f"goroda/{slug}/"), (h1, f"goroda/{slug}/{s}/")],
                       schema=[sch, fs], alt=ALT3(f"goroda/{slug}/{s}/"), ctx=h1, kw=kw)
