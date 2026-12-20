"""3d.disserio.com — 3D Studio. Паспорт дизайна: DISSERIO/DESIGN/passports/3d.md.
Концепция «Премьера изделия»: живая студийная сцена на весь экран (three.js, модели процедурные), режимы рендер / каркас / чертёж
с разрезом и размерами, разборка (exploded view), работы трёх направлений, таблица форматов, расчёт по файлам.
Тёмная тема по умолчанию (петроль + латунь), светлая — «дневная студия». Engineering остаётся светлым листом А3 и не повторяет эту композицию."""
import hashlib, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "3d"
OWN_PAGES = True

V = {
"ru": dict(render="Рендер", wire="Каркас", draw="Чертёж", explode="Разборка", ex_btn="Разобрать", ex_btn2="Собрать", drag="Потяните, чтобы повернуть",
           parts="деталей", tris="треугольников", size="габарит, мм", nogl="Браузер не поддерживает WebGL — показываем снимок сцены.",
           h1="Изделие видно целиком — ещё до того, как его сделали",
           lead="Моделируем по чертежам, фото или образцу и показываем так, как нужно задаче: фотореалистичный рендер для продаж, чертёж с разрезом для производства, разборку для инструкции.",
           cta="Прислать файлы на расчёт", works_h="Работы", works_p="Модели на этой странице построены нашей командой для сайта и работают прямо в браузере. Это демонстрационные работы, а не проекты заказчиков.",
           open3d="Покрутить в 3D", tabs=[("gearbox", "Промышленность"), ("bottle", "Продукт"), ("pavilion", "Архитектура")],
           work={"gearbox": ("Планетарный редуктор, i = 5", "Девять узлов, кинематика с верным передаточным отношением, разрез и разборка для инструкции по сборке."),
                 "bottle": ("Флакон 50 мл", "Стекло с преломлением, жидкость, латунный колпачок и этикетка; разборка упаковки для карточки товара и рекламы."),
                 "pavilion": ("Павильон 5,6 × 3,4 м", "Объёмы, остекление и терраса, низкое солнце и тени — для согласования до проекта.")},
           out_h="Что вы получаете", out_cols=("Файл", "Для чего", "Что проверяем"),
           out=[("STEP, IGES", "Производство, передача конструктору", "Твердотельная геометрия, размеры по исходникам"),
                ("STL, 3MF", "3D-печать", "Герметичность, толщина стенок, ориентация, поддержки"),
                ("GLB, USDZ", "Сайт, AR в телефоне", "Вес файла, PBR-материалы, масштаб 1:1"),
                ("FBX, LOD", "Игры и виртуальные среды", "Полигонаж, развёртка, уровни детализации"),
                ("PNG 4K, 360°", "Карточка товара, каталог", "Требования площадки, белый фон, тени"),
                ("MP4", "Презентация, инструкция", "Разборка, облёт, сценарий согласуем заранее")],
           tasks_h="Задачи", quote_h="Расчёт проекта", quote_p="Пришлите что есть: чертёж, фото с размерами, модель или ссылку. Оценим объём и срок, ответим вопросами, если чего-то не хватает. Цену называем после оценки.",
           need_h="Что приложить", need={"product-3d-visualization": ["Фото товара с 3–4 сторон", "Габариты и цвета", "Требования площадки или пример кадра"],
                                          "3d-print-prep": ["Файл модели (STL, OBJ, STEP)", "Технология и материал печати", "Где деталь будет работать"],
                                          "game-3d-models": ["Референсы и стиль", "Движок и платформа", "Ограничения по полигонам"]},
           steps_h="Как идёт работа", faq_h="Вопросы"),
"en": dict(render="Render", wire="Wireframe", draw="Drawing", explode="Exploded", ex_btn="Explode", ex_btn2="Assemble", drag="Drag to rotate",
           parts="parts", tris="triangles", size="size, mm", nogl="Your browser has no WebGL — showing a still of the scene.",
           h1="See the whole product before it exists",
           lead="We model from drawings, photos or a sample and present it the way the job needs: a photoreal render for sales, a sectioned drawing for production, an exploded view for instructions.",
           cta="Send files for a quote", works_h="Work", works_p="The models on this page were built by our team for this site and run right in your browser. They are demo pieces, not client projects.",
           open3d="Open in 3D", tabs=[("gearbox", "Industrial"), ("bottle", "Product"), ("pavilion", "Architecture")],
           work={"gearbox": ("Planetary gearbox, i = 5", "Nine assemblies, kinematics with the correct ratio, section and exploded view for an assembly guide."),
                 "bottle": ("50 ml bottle", "Refractive glass, liquid, a brass cap and label; an exploded pack for product pages and ads."),
                 "pavilion": ("Pavilion 5.6 × 3.4 m", "Massing, glazing and a deck, low sun and shadows — for sign-off before design.")},
           out_h="What you get", out_cols=("File", "Used for", "What we check"),
           out=[("STEP, IGES", "Manufacturing, hand-off to engineers", "Solid geometry, dimensions from your sources"),
                ("STL, 3MF", "3D printing", "Watertight mesh, wall thickness, orientation, supports"),
                ("GLB, USDZ", "Web, AR on phones", "File weight, PBR materials, 1:1 scale"),
                ("FBX, LOD", "Games and virtual spaces", "Poly count, UVs, levels of detail"),
                ("PNG 4K, 360°", "Product pages, catalogues", "Marketplace rules, white background, shadows"),
                ("MP4", "Presentations, instructions", "Exploded view, fly-around, storyboard agreed first")],
           tasks_h="Tasks", quote_h="Project quote", quote_p="Send what you have: a drawing, photos with dimensions, a model or a link. We estimate scope and timeline and ask questions if something is missing. We quote the price after the estimate.",
           need_h="What to attach", need={"product-3d-visualization": ["Product photos from 3–4 sides", "Dimensions and colours", "Marketplace rules or a sample shot"],
                                          "3d-print-prep": ["Model file (STL, OBJ, STEP)", "Print technology and material", "Where the part will work"],
                                          "game-3d-models": ["References and style", "Engine and platform", "Polygon budget"]},
           steps_h="How it goes", faq_h="Questions"),
"kk": dict(render="Рендер", wire="Қаңқа", draw="Сызба", explode="Бөлшектеу", ex_btn="Бөлшектеу", ex_btn2="Жинау", drag="Айналдыру үшін тартыңыз",
           parts="бөлшек", tris="үшбұрыш", size="габарит, мм", nogl="Браузер WebGL қолдамайды — сахнаның суретін көрсетеміз.",
           h1="Бұйым жасалмай тұрып-ақ толық көрінеді",
           lead="Сызба, фото немесе үлгі бойынша модельдеп, тапсырмаға қажетті түрде көрсетеміз: сатуға фотошынайы рендер, өндіріске қимасы бар сызба, нұсқаулыққа бөлшектелген көрініс.",
           cta="Есептеуге файл жіберу", works_h="Жұмыстар", works_p="Бұл беттегі модельдерді біздің команда сайт үшін жасады, олар тікелей браузерде жұмыс істейді. Бұл тапсырыс берушінің жобасы емес, демонстрациялық жұмыстар.",
           open3d="3D-да айналдыру", tabs=[("gearbox", "Өнеркәсіп"), ("bottle", "Өнім"), ("pavilion", "Сәулет")],
           work={"gearbox": ("Планетарлық редуктор, i = 5", "Тоғыз түйін, дұрыс беріліс қатынасы бар кинематика, жинау нұсқаулығына қима және бөлшектеу."),
                 "bottle": ("Флакон 50 мл", "Сыну әсері бар әйнек, сұйықтық, жез қақпақ және жапсырма; тауар карточкасы мен жарнамаға бөлшектеу."),
                 "pavilion": ("Павильон 5,6 × 3,4 м", "Көлемдер, әйнектеу және терраса, төмен күн мен көлеңке — жобаға дейін келісу үшін.")},
           out_h="Не аласыз", out_cols=("Файл", "Не үшін", "Не тексереміз"),
           out=[("STEP, IGES", "Өндіріс, конструкторға беру", "Қатты денелі геометрия, өлшемдер"),
                ("STL, 3MF", "3D басып шығару", "Тұйықтық, қабырға қалыңдығы, бағдар, тіректер"),
                ("GLB, USDZ", "Сайт, телефондағы AR", "Файл салмағы, PBR материалдар, 1:1 масштаб"),
                ("FBX, LOD", "Ойындар мен виртуалды орта", "Полигон саны, развертка, детальдау деңгейлері"),
                ("PNG 4K, 360°", "Тауар карточкасы, каталог", "Алаң талаптары, ақ фон, көлеңкелер"),
                ("MP4", "Таныстырылым, нұсқаулық", "Бөлшектеу, айнала ұшу, сценарий алдын ала келісіледі")],
           tasks_h="Тапсырмалар", quote_h="Жобаны есептеу", quote_p="Барын жіберіңіз: сызба, өлшемі бар фото, модель немесе сілтеме. Көлем мен мерзімді бағалап, бірдеңе жетіспесе сұрақ қоямыз. Бағаны бағалаудан кейін айтамыз.",
           need_h="Не тіркеу керек", need={"product-3d-visualization": ["Тауардың 3–4 жағынан фотосы", "Габариттер мен түстер", "Алаң талаптары немесе кадр үлгісі"],
                                           "3d-print-prep": ["Модель файлы (STL, OBJ, STEP)", "Басып шығару технологиясы мен материалы", "Бөлшек қайда жұмыс істейді"],
                                           "game-3d-models": ["Референстер мен стиль", "Қозғалтқыш және платформа", "Полигон шектеулері"]},
           steps_h="Жұмыс қалай жүреді", faq_h="Сұрақтар"),
}

S = {
"ru": dict(name="3D Studio", t_home="3D Studio — визуализация товаров, модели для печати и игр, разборка и чертежи | DISSERIO",
  d_home="3D-визуализация товаров для маркетплейсов и сайтов, модели для 3D-печати и игр, разборка изделий и чертежи с разрезом. STEP, STL, GLB, USDZ, FBX.",
  form_ph="Что за объект, какие исходники есть (чертёж, фото, образец, модель), для чего нужна модель, формат и срок",
  process=[("Исходники", "Чертежи, фото с размерами, образец или готовая модель."), ("Модель", "Геометрия с размерами, промежуточная сверка с вами."),
           ("Подготовка", "Материалы и свет для рендера, ремонт сетки для печати, оптимизация для движка."), ("Сдача", "Файлы в нужных форматах и правки по вашим замечаниям.")],
  principles=["Модели чужих брендов и защищённых дизайнов делаем только с разрешения правообладателя.", "Права на заказанную модель передаём вам.",
              "Рендер показывает изделие честно, без свойств, которых у него нет.", "Ваши модели не продаём и не публикуем без согласия."],
  faq=[("Какие форматы?", "STEP, IGES, STL, 3MF, OBJ, FBX, GLB/glTF, USDZ. Для печати проверяем сетку на замкнутость и толщину стенок."),
       ("Можно по фото?", "Да, если известен хотя бы один размер. Для точной геометрии лучше чертёж или образец."),
       ("Покажете промежуточный результат?", "Да: сначала серую модель с размерами, потом материалы и свет."),
       ("Сделаете разборку и анимацию?", "Да: разборка, облёт, порядок сборки. Сценарий согласуем до начала.")]),
"en": dict(name="3D Studio", t_home="3D Studio — product visualization, print and game models, exploded views and drawings | DISSERIO",
  d_home="3D product visualization for marketplaces and websites, models for 3D printing and games, exploded views and sectioned drawings. STEP, STL, GLB, USDZ, FBX.",
  form_ph="The object, what sources you have (drawing, photos, sample, model), what the model is for, format and deadline",
  process=[("Sources", "Drawings, photos with dimensions, a sample or an existing model."), ("Model", "Dimensioned geometry, reviewed with you mid-way."),
           ("Preparation", "Materials and light for render, mesh repair for print, optimization for engines."), ("Delivery", "Files in the formats you need and revisions from your comments.")],
  principles=["Models of others' brands or protected designs only with the rights holder's permission.", "Rights to a commissioned model are transferred to you.",
              "Renders show the product honestly, without features the real item lacks.", "We don't sell or publish your models without consent."],
  faq=[("Which formats?", "STEP, IGES, STL, 3MF, OBJ, FBX, GLB/glTF, USDZ. For print we check the mesh is watertight and walls are thick enough."),
       ("From photos?", "Yes, if at least one dimension is known. For accurate geometry a drawing or sample is better."),
       ("Will I see progress?", "Yes: first a grey dimensioned model, then materials and light."),
       ("Exploded views and animation?", "Yes: exploded view, fly-around, assembly order. We agree the storyboard first.")]),
"kk": dict(name="3D Studio", t_home="3D Studio — тауарларды визуализациялау, басып шығару және ойын модельдері, бөлшектеу | DISSERIO",
  d_home="Маркетплейстер мен сайттарға тауарлардың 3D-визуализациясы, 3D басып шығару мен ойындарға модельдер, бөлшектеу және қималы сызбалар.",
  form_ph="Қандай нысан, қандай бастапқы материалдар бар, модель не үшін керек, пішім және мерзім",
  process=[("Бастапқы материалдар", "Сызбалар, өлшемі бар фото, үлгі немесе дайын модель."), ("Модель", "Өлшемдері бар геометрия, аралық түрде сізбен тексеру."),
           ("Дайындау", "Рендерге материал мен жарық, басып шығаруға торды жөндеу, қозғалтқышқа оңтайландыру."), ("Тапсыру", "Қажетті пішімдегі файлдар және ескертулер бойынша түзетулер.")],
  principles=["Бөтен брендтердің модельдерін тек құқық иесінің рұқсатымен жасаймыз.", "Тапсырыс берілген модельге құқықтар сізге беріледі.",
              "Рендер бұйымды адал көрсетеді.", "Модельдеріңізді келісімсіз сатпаймыз және жарияламаймыз."],
  faq=[("Қандай пішімдер?", "STEP, IGES, STL, 3MF, OBJ, FBX, GLB/glTF, USDZ."), ("Фото бойынша бола ма?", "Иә, кем дегенде бір өлшем белгілі болса."),
       ("Аралық нәтижені көрсетесіз бе?", "Иә: алдымен өлшемдері бар сұр модель, содан кейін материалдар мен жарық."),
       ("Бөлшектеу мен анимация жасайсыз ба?", "Иә: бөлшектеу, айнала ұшу, жинау тәртібі. Сценарийді алдын ала келісеміз.")]),
}
for l in S: S[l]["js"] = {k: V[l][k] for k in ("render", "wire", "draw", "ex_btn", "ex_btn2", "parts", "tris", "size", "nogl")}
NAMES = {
 "en": {"product-3d-visualization": ("3D product visualization for e-commerce", "Photoreal images, 360° views and AR models of your products."), "3d-print-prep": ("3D print preparation", "Mesh repair, wall thickness checks and print-ready files."), "game-3d-models": ("3D models for games and virtual spaces", "Optimized geometry, textures and levels of detail for engines.")},
 "kk": {"product-3d-visualization": ("E-commerce үшін тауарлардың 3D-визуализациясы", "Фотошынайы суреттер, 360° көріністер және AR модельдер."), "3d-print-prep": ("Модельдерді 3D басып шығаруға дайындау", "Торды жөндеу, қабырға қалыңдығын тексеру, басып шығаруға дайын файлдар."), "game-3d-models": ("Ойындар мен виртуалды ортаға 3D-модельдер", "Оңтайландырылған геометрия, текстуралар және детальдау деңгейлері.")},
}


def home(lang, svcs):
    v, s, l = V[lang], S[lang], svc.L[lang]
    names = NAMES.get(lang, {})
    nm = lambda x: names.get(x["slug"], (x["service"], x["lead"])) if lang != "ru" else (x["service"], x["lead"])
    modes = "".join(f'<button type="button" data-mode="{k}" aria-pressed="{"true" if k == "render" else "false"}">{E(v[k])}</button>' for k in ("render", "wire", "draw"))
    tabs = "".join(f'<button type="button" role="tab" data-work="{k}" aria-selected="{"true" if i == 0 else "false"}">{E(t)}</button>' for i, (k, t) in enumerate(v["tabs"]))
    works = "".join(f'<figure class="st-work" data-work="{k}"{"" if i == 0 else " hidden"}><img src="/assets/works/{k}.webp" alt="{E(v["work"][k][0])}" width="1600" height="1000" loading="lazy" decoding="async">'
                    f'<figcaption><h3>{E(v["work"][k][0])}</h3><p>{E(v["work"][k][1])}</p><button type="button" class="st-open" data-model="{k}">{E(v["open3d"])}</button></figcaption></figure>'
                    for i, (k, _) in enumerate(v["tabs"]))
    rows = "".join(f"<tr><th scope=\"row\">{E(a)}</th><td>{E(b)}</td><td>{E(c)}</td></tr>" for a, b, c in v["out"])
    tasks = "".join(f'<li data-svc><a href="/{x["slug"]}/"><b>{E(nm(x)[0])}</b><span>{E(nm(x)[1])}</span></a></li>' for x in svcs)
    radios = "".join(f'<label><input type="radio" name="st-task" value="{x["slug"]}"{" checked" if i == 0 else ""}><span>{E(nm(x)[0])}</span></label>' for i, x in enumerate(svcs))
    needs = "".join(f'<ul class="st-need" data-for="{k}"{"" if i == 0 else " hidden"}>' + "".join(f"<li>{E(t)}</li>" for t in items) + "</ul>" for i, (k, items) in enumerate(v["need"].items()))
    steps = "".join(f"<li><b>{E(a)}</b><span>{E(b)}</span></li>" for a, b in s["process"])
    faq = "".join(f"<details><summary>{E(q)}</summary><p>{E(a)}</p></details>" for q, a in s["faq"])
    prin = "".join(f"<li>{E(p)}</li>" for p in s["principles"])
    note = "" if lang == "ru" else f'<p class="st-note">{E(l["only_ru"])}</p>'
    return f"""<section class="st-hero" aria-labelledby="st-h1">
<div class="st-stage" id="st-stage" data-mode="render"><canvas aria-label="{E(v['work']['gearbox'][0])}"></canvas><div class="st-dims" aria-hidden="true"></div>
<img class="st-poster" src="/assets/works/gearbox.webp" alt="" width="1600" height="1000"><p class="st-nogl">{E(v['nogl'])}</p></div>
<div class="st-rail" role="group" aria-label="{E(v['render'])} / {E(v['wire'])} / {E(v['draw'])}">{modes}</div>
<dl class="st-readout" aria-live="polite"><div><dt id="st-title"></dt></div><div><dd id="st-parts"></dd><dt>{E(v['parts'])}</dt></div><div><dd id="st-size"></dd><dt>{E(v['size'])}</dt></div><div><dd id="st-tris"></dd><dt>{E(v['tris'])}</dt></div></dl>
<div class="st-explode"><label for="st-ex">{E(v['explode'])}</label><input type="range" id="st-ex" min="0" max="100" value="0"><button type="button" id="st-exb">{E(v['ex_btn'])}</button></div>
<div class="st-copy"><h1 id="st-h1">{E(v['h1'])}</h1><p>{E(v['lead'])}</p><div class="st-act"><a class="st-cta" href="#quote">{E(v['cta'])}</a><span class="st-drag">{E(v['drag'])}</span></div></div>
<p class="sr-only" id="st-say" aria-live="polite"></p>
</section>
<section class="st-works" id="works" aria-labelledby="st-works-h"><header><h2 id="st-works-h">{E(v['works_h'])}</h2><p>{E(v['works_p'])}</p><div class="st-tabs" role="tablist">{tabs}</div></header>{works}</section>
<section class="st-out" id="formats" aria-labelledby="st-out-h"><h2 id="st-out-h">{E(v['out_h'])}</h2><div class="st-table"><table><thead><tr><th scope="col">{E(v['out_cols'][0])}</th><th scope="col">{E(v['out_cols'][1])}</th><th scope="col">{E(v['out_cols'][2])}</th></tr></thead><tbody>{rows}</tbody></table></div></section>
<section class="st-tasks" id="services" aria-labelledby="st-tasks-h"><h2 id="st-tasks-h">{E(v['tasks_h'])}</h2><div><ul>{tasks}</ul>{note}</div></section>
<section class="st-quote" id="quote" aria-labelledby="st-quote-h"><div class="st-quote-l"><h2 id="st-quote-h">{E(v['quote_h'])}</h2><p>{E(v['quote_p'])}</p>
<fieldset class="st-pick"><legend>{E(v['tasks_h'])}</legend>{radios}</fieldset><h3>{E(v['need_h'])}</h3>{needs}</div>
<div class="st-quote-r" id="brief">{kit.lead_form(lang, UID, fields=("name", "contact", "message", "deadline"), placeholder=s['form_ph'])}</div></section>
<section class="st-how" id="process"><div><h2>{E(v['steps_h'])}</h2><ol>{steps}</ol><ul class="st-prin">{prin}</ul></div><div id="faq"><h2>{E(v['faq_h'])}</h2>{faq}</div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, hero=lambda lang, s: "", home=home, default_theme="dark",
           fonts=[("Fira Sans Extra Condensed", "fira-sans-extra-condensed"), ("Fira Sans", "fira-sans")],
           light={"bg": "#eef1ef", "fg": "#13272d", "accent": "#94661a", "link": "#7f5612", "onacc": "#ffffff"},
           dark={"bg": "#0f2329", "fg": "#ece6d8", "accent": "#d4a94f", "link": "#e2bd6c", "onacc": "#1a1206"},
           preload=["fira-sans-extra-condensed-latin-600.woff2", "fira-sans-cyrillic-400.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))


def build(d, u, page_indexable, tools=()):
    out = svc.build(CFG, d, u, page_indexable)
    # сцена отдельным скриптом (three.js, ~600 КБ, defer) — только на главных
    sh = hashlib.md5(open(os.path.join(HERE, "assets", "scene.js"), "rb").read()).hexdigest()[:10]
    for lang in svc.LANGS:
        p = os.path.join(d, kit.url(lang, "").strip("/"), "index.html")
        h = open(p, encoding="utf-8").read().replace("</body>", f'<script src="/assets/scene.js?v={sh}" defer></script></body>', 1)
        open(p, "w", encoding="utf-8").write(h)
    return out
