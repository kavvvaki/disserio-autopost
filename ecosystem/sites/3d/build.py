"""3d.disserio.com — «мастерская»: один объект в трёх состояниях работы — каркас, чертёж, рендер. Вращение мышью или пальцем,
на телефоне модель статична до касания (экономия батареи). Собственный лёгкий рендер на canvas, без внешних библиотек."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(os.path.dirname(HERE), "_kit"))
import kit, svc  # noqa: E402

E = kit.E
UID = "3d"
OWN_PAGES = True
V = {"ru": dict(wire="Каркас", draw="Чертёж", render="Рендер", hint="Потяните, чтобы повернуть", tap="Нажмите, чтобы повернуть", part="Кронштейн · 120 × 80 × 60 мм", front="Вид спереди", top="Вид сверху", side="Вид слева"),
     "en": dict(wire="Wireframe", draw="Drawing", render="Render", hint="Drag to rotate", tap="Tap to rotate", part="Bracket · 120 × 80 × 60 mm", front="Front view", top="Top view", side="Left view"),
     "kk": dict(wire="Қаңқа", draw="Сызба", render="Рендер", hint="Айналдыру үшін тартыңыз", tap="Айналдыру үшін басыңыз", part="Кронштейн · 120 × 80 × 60 мм", front="Алдынан көрініс", top="Үстінен көрініс", side="Сол жақтан көрініс")}
S = {
"ru": dict(name="3D и чертежи", t_home="3D-моделирование: визуализация товаров, подготовка к 3D-печати, модели для игр | DISSERIO",
  d_home="3D-визуализация товаров для маркетплейсов и сайтов, подготовка моделей к 3D-печати, 3D-модели для игр и виртуальных сред. Форматы STEP, STL, GLB, OBJ, FBX.",
  h1="Один объект — каркас, чертёж и рендер", lead="Моделируем по чертежам, фото или образцу и готовим под задачу: картинки для маркетплейса, файл для печати или оптимизированную модель для движка.",
  cat_h="Услуги", form_ph="Что за объект, какие исходники есть (чертёж, фото, образец, модель), для чего нужна модель, формат и срок",
  process=[("Исходники", "Чертежи, фото с размерами, образец или готовая модель."), ("Модель", "Геометрия с размерами, проверка с вами на промежуточном виде."), ("Подготовка", "Текстуры и свет для рендера, ремонт сетки для печати, оптимизация для движка."), ("Сдача", "Файлы в нужных форматах и превью.")],
  principles=["Модели по чужим брендам и защищённым дизайнам делаем только с разрешения правообладателя.", "Права на заказанную модель передаём вам.", "Рендер честно показывает товар: без «улучшений», которых нет у реального изделия.", "Не продаём ваши модели третьим лицам."],
  faq=[("Какие форматы?", "STEP, IGES, STL, 3MF, OBJ, FBX, GLB/glTF, USDZ. Для печати проверяем сетку на замкнутость и толщину стенок."), ("Можно по фото?", "Да, если есть хотя бы один известный размер. Для точной геометрии лучше чертёж или образец."), ("Есть ли каталог готовых моделей?", "Готовим собственный каталог с лицензиями; пока модели делаем под заказ.")]),
"en": dict(name="3D & drawings", t_home="3D modelling: product visualization, 3D print preparation, game models | DISSERIO",
  d_home="3D product visualization for marketplaces and websites, model preparation for 3D printing, 3D models for games and virtual environments. STEP, STL, GLB, OBJ, FBX.",
  h1="One object — wireframe, drawing and render", lead="We model from drawings, photos or a sample and prepare for the job: marketplace images, a print-ready file or an optimized model for a game engine.",
  cat_h="Services", form_ph="The object, what sources you have (drawing, photos, sample, model), what the model is for, format and deadline",
  process=[("Sources", "Drawings, photos with dimensions, a sample or an existing model."), ("Model", "Dimensioned geometry, reviewed with you mid-way."), ("Preparation", "Textures and lighting for render, mesh repair for print, optimization for engines."), ("Delivery", "Files in the formats you need, with previews.")],
  principles=["Models of others' brands or protected designs only with the rights holder's permission.", "Rights to a commissioned model are transferred to you.", "Renders show the product honestly, without features the real item lacks.", "We don't sell your models to third parties."],
  faq=[("Which formats?", "STEP, IGES, STL, 3MF, OBJ, FBX, GLB/glTF, USDZ. For print we check the mesh is watertight and walls are thick enough."), ("From photos?", "Yes, if at least one dimension is known. For accurate geometry a drawing or sample is better."), ("Is there a catalogue of ready models?", "We're building our own licensed catalogue; for now models are made to order.")]),
"kk": dict(name="3D және сызбалар", t_home="3D модельдеу: тауарларды визуализациялау, 3D басып шығаруға дайындау | DISSERIO",
  d_home="Маркетплейстер мен сайттарға тауарлардың 3D-визуализациясы, модельдерді 3D басып шығаруға дайындау, ойындарға арналған 3D-модельдер.",
  h1="Бір нысан — қаңқа, сызба және рендер", lead="Сызбалар, фото немесе үлгі бойынша модельдеп, тапсырмаға дайындаймыз: маркетплейске суреттер, басып шығаруға файл немесе қозғалтқышқа модель.",
  cat_h="Қызметтер", form_ph="Қандай нысан, қандай бастапқы материалдар бар, модель не үшін керек, пішім және мерзім",
  process=[("Бастапқы материалдар", "Сызбалар, өлшемі бар фото, үлгі немесе дайын модель."), ("Модель", "Өлшемдері бар геометрия, аралық түрде сізбен тексеру."), ("Дайындау", "Рендерге текстура мен жарық, басып шығаруға тор жөндеу."), ("Тапсыру", "Қажет пішімдегі файлдар және превью.")],
  principles=["Бөтен брендтердің модельдерін тек құқық иесінің рұқсатымен жасаймыз.", "Тапсырыс берілген модельге құқықтар сізге беріледі.", "Рендер тауарды адал көрсетеді.", "Модельдеріңізді үшінші тұлғаларға сатпаймыз."],
  faq=[("Қандай пішімдер?", "STEP, IGES, STL, 3MF, OBJ, FBX, GLB/glTF, USDZ."), ("Фото бойынша бола ма?", "Иә, кем дегенде бір өлшем белгілі болса."), ("Дайын модельдер каталогы бар ма?", "Лицензиясы бар өз каталогымызды дайындап жатырмыз.")]),
}
for l in S: S[l]["js"] = V[l]
NAMES = {
 "en": {"product-3d-visualization": ("3D product visualization for e-commerce", "Photoreal images, 360° views and AR models of your products."), "3d-print-prep": ("3D print preparation", "Mesh repair, wall thickness checks and print-ready files."), "game-3d-models": ("3D models for games and virtual environments", "Optimized models with LODs and textures for game engines.")},
 "kk": {"product-3d-visualization": ("E-commerce үшін тауарлардың 3D-визуализациясы", "Тауарларыңыздың фотошынайы суреттері, 360° көріністер және AR модельдер."), "3d-print-prep": ("3D басып шығаруға дайындау", "Торды жөндеу, қабырға қалыңдығын тексеру."), "game-3d-models": ("Ойындарға арналған 3D-модельдер", "Ойын қозғалтқыштарына оңтайландырылған модельдер.")}}


FMT = {"ru": ("Что получаете", ["STEP · IGES", "STL · 3MF для печати", "GLB · USDZ для сайта и AR", "Рендеры 2000 px", "Вид 360°"]),
       "en": ("What you get", ["STEP · IGES", "STL · 3MF for print", "GLB · USDZ for web and AR", "2000 px renders", "360° view"]),
       "kk": ("Не аласыз", ["STEP · IGES", "Басып шығаруға STL · 3MF", "Сайт пен AR үшін GLB · USDZ", "2000 px рендерлер", "360° көрініс"])}


def hero(lang, s):
    """Композиция «студия»: тёмная циклорама на всю ширину, объект в центре, текст поверх внизу слева,
    переключатель режимов — вертикальной рейкой справа, под сценой — лента форматов. Отличается от engineering (светлый лист А3)."""
    v = V[lang]
    modes = "".join(f'<button type="button" data-mode="{k}" aria-pressed="{"true" if k == "wire" else "false"}">{E(v[k])}</button>' for k in ("wire", "draw", "render"))
    fh, fl = FMT[lang]
    return f"""<section class="td-hero td-studio"><figure class="td-stage" data-mode="wire"><div class="td-modes" role="group">{modes}</div><canvas id="td-c" width="640" height="480" aria-label="{E(v['part'])}"></canvas>
<div class="td-draw" aria-hidden="true"></div><div class="td-txt"><h1>{E(s['h1'])}</h1><p class="v-lead">{E(s['lead'])}</p><a class="v-cta" href="#brief">{E(svc.L[lang]['brief_h'])}</a></div>
<figcaption><span>{E(v['part'])}</span><span class="td-hint" data-hint="{E(v['hint'])}" data-tap="{E(v['tap'])}">{E(v['hint'])}</span></figcaption></figure>
<div class="td-fmt"><b>{E(fh)}</b><ul>{"".join(f"<li>{E(x)}</li>" for x in fl)}</ul></div></section>"""


CFG = dict(uid=UID, here=HERE, S=S, svc_names=NAMES, hero=hero, fonts=[("Tektur", "tektur"), ("Inter Tight", "inter-tight")],
           light={"bg": "#eeece8", "fg": "#1d1d1f", "accent": "#c2410c", "link": "#b23a0a", "onacc": "#ffffff"}, dark={"bg": "#121212", "fg": "#ececec", "accent": "#ff8a3d", "link": "#ff9d5c", "onacc": "#121212"},
           preload=["inter-tight-latin.woff2"])


def records(u): return svc.records_for(UID, u)
def is_indexable(u, rel, page_indexable): return page_indexable(u, records(u).get(rel))
def build(d, u, page_indexable, tools=()): return svc.build(CFG, d, u, page_indexable)
