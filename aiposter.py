"""ИИ-постеры целиком (как в примерах: комикс, неон-студия, мем из 3 кадров, 3D-сюрреализм, инфографика и т. д.).

Почему так: в примерах картинку вместе с надписями рисует сама нейросеть (Nano Banana Pro / GPT-image) —
текст «живёт» внутри сцены: на кружках, стикерах, табличках. Наложение HTML-текста на фото так не умеет.

Цепочка:
  1) ИИ-копирайтер пишет концепт под выбранный стиль: заголовок, акцент, подзаголовок, 3–4 выноски,
     надписи на предметах, сцену и героя;
  2) из концепта собирается подробный промпт по рецепту стиля (STYLES);
  3) бесплатный генератор рисует постер (по очереди IMG_ORDER);
  4) Gemini-«корректор» читает надписи на картинке и сверяет с текстом — при ошибках перерисовка (до 2 попыток);
  5) снизу добавляется фирменная плашка с сайтом и WhatsApp (её рисуем сами — контакты всегда без ошибок).
Генераторы — бесплатные: Pollinations (ежедневные баллы; gptimage, imagen-4, grok-imagine, flux-2-dev),
Cloudflare Workers AI (10 000 нейронов в день; FLUX.2 klein), Gemini — только если на ключе включена оплата.
Если всё недоступно — возвращаем None, и задача берёт прежний движок poster.py. Лимит в день — AI_POSTER_MAX_PER_DAY."""
import base64, datetime, difflib, json, os, random, re, urllib.error, urllib.parse, urllib.request
from PIL import Image, ImageDraw, ImageFont

import config
from ai import generate_json

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "assets", "fonts")
UA = "Mozilla/5.0 (compatible; DisserioBot/1.0)"
API = "https://generativelanguage.googleapis.com/v1beta"
PREF = ["gemini-3-pro-image-preview", "gemini-3-pro-image", "gemini-3.1-flash-image-preview", "gemini-3.1-flash-image", "gemini-2.5-flash-image"]
LANGNAME = {"ru": "Russian (Cyrillic)", "kk": "Kazakh (Cyrillic, with letters ә ғ қ ң ө ұ ү һ і)"}
LANG_PHRASE = {"ru": "на русском языке", "kk": "на казахском языке"}
SAFE = ("All people are adult university students or young professionals in modest, casual, fully covering clothing; no sexualization; "
        "no real brands, logos or watermarks; no real people.")

# ------------------------------------------------------------------ библиотека стилей
# slots: H — заголовок, A — слово-акцент из заголовка, S — подзаголовок, B — выноски (список), P — надписи на предметах (список),
# C — призыв, W — герой, X — сцена/метафора, F — цвет нижней плашки (ее оставляем пустой)
STYLES = {
    "comic_noir": dict(name="Чёрно-белый комикс с красным", fmt=("post", "story"), foot="#111111", tpl=(
        "Black-and-white manga/comic book poster, clean bold ink linework, halftone shading, subtle red accent color only. "
        "Left column: huge bold condensed sans-serif headline '{H}' in black with the word '{A}' in bright red, below it a small handwritten note '{S}' with a doodled heart. "
        "Right side: 3 stacked comic panels separated by thick white gutters, each panel shows {W} in a different emotional moment: {X}. "
        "Each panel has a red rectangular label box and a white checklist card with these items: {B}. "
        "Foreground props with handwritten text: {P}. Editorial storytelling composition, high contrast, magazine quality.")),
    "neon_studio": dict(name="Неоновая студия", fmt=("post", "story"), foot="#2A0F2A", tpl=(
        "Photorealistic fashion-editorial ad photo in a moody magenta-pink studio with neon light strip and soft haze. "
        "{W} sits on a black director's chair and shouts into a white-and-pink megaphone, confident pose, sunglasses. {X}. "
        "Stacked retro CRT TVs on the left show black-and-white portraits of students with books. "
        "Huge bold heavy sans-serif headline at the top-left, white letters: '{H}', the word '{A}' in hot pink. "
        "Below: thin white uppercase line '{S}'. A dark rounded translucent chip with pink text '{C}'. "
        "A road case on the right with stickers: {P}. Cinematic lighting, 8k, sharp.")),
    "dark_editorial": dict(name="Тёмный редакционный", fmt=("post", "story"), foot="#0E0E0E", tpl=(
        "Dark moody cinematic photo ad, deep shadows, warm rim light, dust particles in the air. {W} smiling, holding {X}, in a dim university library at night. "
        "Gigantic white grunge-textured ultra-condensed headline across the top: '{H}'. "
        "Below on the left: three bright red circular icons with white line pictograms, each followed by short white text: {B}. "
        "A small dark card with a red heart icon and text '{S}'. A bold red rounded pill button with white text '{C}'. "
        "Handwritten white note in the corner: {P}. Premium advertising photography.")),
    "cozy_steps": dict(name="Уютная инфографика", fmt=("post", "story"), foot="#24344D", tpl=(
        "Bright airy lifestyle photo: {W} in a cozy knit sweater and glasses works on a laptop at a light wooden desk by a window, white hydrangeas in a vase, "
        "a mug with a gold heart. {X}. Top: big bold navy headline '{H}' with the part '{A}' inside a golden rounded pill, small golden rays around it. "
        "Right side: four white rounded pills, each with a gold number circle, short navy text and a thin line icon: {B}. "
        "A framed print on the shelf with handwritten text: {P}. Clean, warm, Pinterest aesthetic, soft daylight.")),
    "meme_cat": dict(name="Мем из трёх кадров с котом", fmt=("story", "post"), foot="#1B1B1B", tpl=(
        "Vertical 3-panel humorous meme poster on a dark frame. Top title in huge bold black letters on a cream banner: '{H}'. "
        "Three photorealistic panels with the same fluffy tabby cat dressed as a student (tiny shirt and tie) at a desk: {X}. "
        "Each panel has an orange tag label with bold text and a hand-drawn arrow: {B}. "
        "Props with funny handwritten labels in the panels: {P}. Bottom banner with paw icon and coffee cup icon, bold text '{C}' with one word in orange. Warm office light, very funny and relatable.")),
    "cartoon_animals": dict(name="3D-мультяшные зверята", fmt=("post", "story"), foot="#203A5C", tpl=(
        "Pixar-style 3D cartoon illustration, a chaotic funny student dormitory study room. Characters: a giraffe in glasses typing, a sleepy husky in a tie, "
        "a hamster eating a huge sandwich, an excited hedgehog holding a stack of papers, a parrot with a megaphone. {X}. "
        "A big paper poster pinned to the wall with hand-lettered colorful headline: '{H}' and a smaller line '({S})'. "
        "Funny labels on mugs and sticky notes: {P}. Bright saturated colors, expressive faces, highly detailed.")),
    "pop_illustration": dict(name="Поп-иллюстрация с выносками", fmt=("post", "story"), foot="#121212", tpl=(
        "Semi-realistic digital illustration ad, cozy living room, {W} relaxing on a sofa with a phone, curly hair, oversized sweater. {X}. "
        "A glowing red push-notification bubble pops out of the phone with bold text '{A}'. Floating icons burst around: books, a graduation cap, a laptop, coffee, sparkles. "
        "Top: black brush-stroke banner with bold white text '{H}' and a white speech bubble '{S}'. "
        "Bottom: stacked brush-stroke banners with bold text '{C}' with key part in big yellow letters. Mug text: {P}. Vibrant, energetic, social-media ad style.")),
    "surreal_billboard": dict(name="3D-сюрреализм: билборд", fmt=("post", "story"), foot="#1A1A1A", tpl=(
        "Photorealistic street scene on a sunny day in a modern city. A giant 3D object — {X} — bursts out of a bright yellow billboard, "
        "concrete chunks flying, dynamic splash. {W} stands next to it, hands on cheeks, laughing in surprise. "
        "On the billboard: playful hand-lettered black headline '{H}' with a pink brush underline under '{A}' and a small doodled heart. "
        "Small sticker on the billboard corner: {P}. Award-winning creative advertising, crisp details, shallow depth of field.")),
    "app_card": dict(name="Карточка как в приложении", fmt=("post", "story"), foot="#2F4B3A", tpl=(
        "Clean modern mobile app UI card on a soft cream background with subtle shadows, premium product design. Top: big dark-green bold title '{H}', "
        "under it gray text '{S}', small meta icons with text: {P}. A large photorealistic hero object on the right: {X}. "
        "A dark-green pill button with white text '{C}' and a plus icon. Below: a rounded panel 'Шаги' with five small 3D icons in a row connected by dotted lines, "
        "each captioned: {B}. Bottom row of three small feature tags with leaf and bolt icons. Dribbble-quality UI.")),
    "landing_green": dict(name="Лендинг: изумруд и золото", fmt=("post",), foot="#173A2E", tpl=(
        "Elegant website landing page mockup, deep emerald green background, cream and gold accents. Left: a floating photorealistic 3D hero object — {X} — with small leaves "
        "and paper sheets flying. Right: large decorative high-contrast serif title '{H}', small kicker '{A}', paragraph text '{S}'. "
        "Below: a carousel of 5 small tilted cards showing study scenes, with captions: {B}. Rounded coral button '{C}'. Luxurious, editorial.")),
    "coupon_board": dict(name="Акционная доска", fmt=("story",), foot="#7A1414", tpl=(
        "Warm cozy café interior with autumn leaves and bokeh lights. {W} in a modest beige knit sweater smiles and points at a large screen. {X}. "
        "On the screen: white brand area and three stacked red rounded cards, each with bold white offer text on the left and a white rounded code box on the right: {B}. "
        "Bold title on the screen: '{H}'. Laptop and books on the table. Photorealistic, inviting, appetizing light.")),
    "magazine_cover": dict(name="Обложка журнала", fmt=("post", "story"), foot="#111111", tpl=(
        "Glossy fashion magazine cover. Studio portrait of {W} holding {X}, confident gaze, seamless colored backdrop in burnt orange. "
        "Huge elegant masthead at the top in white Didone serif: '{H}' with '{A}' in italic. Cover lines on the left in bold sans: {B}. "
        "Small round sticker '{C}'. Barcode-free. Vogue-level retouching and lighting.")),
    "blueprint": dict(name="Инженерный чертёж", fmt=("post", "story"), foot="#0B2545", tpl=(
        "Technical blueprint poster on deep blue paper with white precise line drawings, dimension lines, grids and annotations. "
        "Center: an isometric engineering drawing of {X} with callout leaders. A young engineer ({W}) in a hard hat studies it with a tablet, photoreal, blended with the drawing. "
        "Headline in a bold white stencil font: '{H}', the word '{A}' in safety orange. Annotation tags in orange boxes: {B}. "
        "Title block in the corner with text '{S}'. Precise, smart, premium.")),
    "chalkboard": dict(name="Меловая доска", fmt=("post", "story"), foot="#1F2A24", tpl=(
        "Realistic green chalkboard in a university classroom, chalk dust, wooden frame. Hand-drawn chalk lettering headline '{H}' with '{A}' in yellow chalk, "
        "chalk doodles of formulas, arrows and stars. Chalk bullet list: {B}. {W} in the foreground smiling, holding chalk, {X}. "
        "A sticky note on the board corner: {P}. Warm daylight, nostalgic, sharp.")),
    "sticky_wall": dict(name="Стена стикеров", fmt=("post", "story"), foot="#222222", tpl=(
        "Top-down photo of a cork board and white wall covered in colorful sticky notes, index cards, red thread connections and pins — a student planning a thesis. "
        "The biggest yellow note has bold marker text '{H}'. Other notes with handwritten marker text: {B}. Small notes: {P}. "
        "{W}'s hand pins a red note that says '{A}'. {X}. Natural light, tactile, authentic.")),
    "scrapbook": dict(name="Скрапбук с полароидами", fmt=("post", "story"), foot="#2B2118", tpl=(
        "Aesthetic scrapbook collage on kraft paper: polaroid photos of student life ({X}), torn paper pieces, washi tape, dried flowers, stamps. "
        "Big cut-out magazine letters headline: '{H}'. Handwritten captions on tape strips: {B}. A small note card '{S}' with a doodled heart. "
        "Labels on stickers: {P}. Warm film grain, cozy, Pinterest-worthy.")),
    "isometric_3d": dict(name="Изометрия 3D", fmt=("post", "story"), foot="#1E1B4B", tpl=(
        "Cute isometric 3D illustration, soft clay render, pastel violet and orange palette: a tiny university campus on a floating island with a library, a lab and a dorm. {X}. "
        "Tiny people walk between buildings. Floating 3D speech-bubble signs with text: {B}. Big bold rounded 3D headline at the top: '{H}', the word '{A}' in orange. "
        "Small sign: {P}. Blender, octane render, highly detailed.")),
    "claymation": dict(name="Пластилин", fmt=("post", "story"), foot="#3A2A1A", tpl=(
        "Stop-motion claymation scene, handmade plasticine characters and props with fingerprints texture. A plasticine {W} at a tiny desk, {X}. "
        "Plasticine letters headline standing on the desk: '{H}'. Tiny clay signs: {B}. Clay mug label: {P}. Warm soft studio light, Aardman style.")),
    "retro_70s": dict(name="Ретро 70-х", fmt=("post", "story"), foot="#3B1F0E", tpl=(
        "1970s retro poster, sunburst stripes in orange, mustard and brown, grainy offset print texture. {W} with a big smile and a stack of books, {X}. "
        "Groovy bold rounded headline with outline and drop shadow: '{H}', '{A}' in cream. Starburst badge with text '{C}'. Small text bubbles: {B}. Vintage, fun.")),
    "swiss_minimal": dict(name="Швейцарский минимализм", fmt=("post",), foot="#E8E4DC", tpl=(
        "International Typographic Style (Swiss) poster: off-white background, strict grid, giant black grotesque headline '{H}' set flush left, "
        "a single bold red circle and one striking photo cut-out of {X}. Small numbered text blocks in the grid: {B}. Fine rule lines. Museum-quality graphic design.")),
    "y2k_chrome": dict(name="Y2K хром", fmt=("story", "post"), foot="#0A0A1F", tpl=(
        "Y2K aesthetic poster: iridescent chrome 3D letters headline '{H}' floating over a dreamy holographic gradient (lilac, cyan, silver), sparkles and stars. "
        "{W} with a flip phone and headphones, {X}. Glossy pill buttons with text: {B}. Small pixel sticker '{C}'. Glossy, futuristic-nostalgic.")),
    "newspaper": dict(name="Газета-сенсация", fmt=("post",), foot="#141414", tpl=(
        "Vintage newspaper front page, cream paper, black ink, halftone photos. Huge bold headline in a condensed serif: '{H}'. Subheadline: '{S}'. "
        "Main photo shows {W} with {X}. Short column headings: {B}. A red rubber stamp across the corner: '{A}'. Authentic print texture.")),
}
STORY_ONLY = {k for k, v in STYLES.items() if v["fmt"][0] == "story"}



# ------------------------------------------------------------------ современные стили (по умолчанию)
# Сцены БЕЗ текста: надписи набираем мы (hybrid.py) — точные буквы и современная типографика.
STYLES.update({
    "gradient_3d": {"name": "3D-объект на градиенте", "fmt": ("post", "story"), "foot": "#1B1440",
                    "tpl": "Premium 3D render advertising visual: a glossy, softly lit 3D object — {X} — floating at an angle over a smooth vivid "
                           "gradient background (electric violet to warm orange), soft long shadow, subtle glass and chrome details, tiny floating "
                           "spheres and sparkles around it. Apple-keynote / Behance-trending product ad aesthetic, octane render, ultra clean."},
    "color_block": {"name": "Фото на цветном блоке", "fmt": ("post", "story"), "foot": "#111111",
                    "tpl": "Bold modern advertising photo: {W}, cut-out studio portrait with confident joyful expression and dynamic pose, holding {X}, "
                           "placed on a flat saturated color-block background (deep cobalt blue with a large bright yellow geometric shape behind). "
                           "Crisp studio lighting, subtle drop shadow, Nike / Spotify campaign aesthetic, high fashion commercial photography."},
    "glass_dark": {"name": "Тёмное стекло", "fmt": ("post", "story"), "foot": "#0B0F1A",
                   "tpl": "Sleek dark tech advertising visual: frosted glassmorphism panels and a glowing 3D object — {X} — on a deep navy-black "
                          "background with soft cyan and violet light blooms, reflections on glossy floor, premium SaaS landing-page hero aesthetic, "
                          "minimal, cinematic, 8k."},
    "lifestyle_photo": {"name": "Лайфстайл-фото", "fmt": ("post", "story"), "foot": "#1E1E1E",
                        "tpl": "Authentic modern lifestyle advertising photo: {W} in a bright minimal co-working space with plants and big windows, "
                               "relaxed and happy, laptop and {X} on the desk, natural daylight, shallow depth of field, warm film tones, "
                               "Airbnb / Notion campaign aesthetic, editorial quality."},
    "iso_desk": {"name": "Изометрия 3D", "fmt": ("post", "story"), "foot": "#2B1F5C",
                 "tpl": "Clean isometric 3D illustration of a tidy student desk floating on a pastel platform: laptop, books, coffee cup, {X}, "
                        "small plants, soft clay-like materials, pastel lavender and peach palette, soft global illumination, Dribbble-quality 3D."},
    "night_neon": {"name": "Ночной неон", "fmt": ("post", "story"), "foot": "#120B1F",
                   "tpl": "Cinematic night photo of {W} in a modern city street with blurred neon signs and bokeh lights (magenta and cyan), "
                          "wet asphalt reflections, holding {X}, confident look, fashion campaign lighting, 35mm, high contrast, ultra detailed."},
})
MODERN = ["gradient_3d", "color_block", "glass_dark", "lifestyle_photo", "iso_desk", "night_neon"]

def enabled():
    return os.getenv("AI_POSTER", "1") != "0" and any(os.getenv(k, "").strip() for k in ("POLLINATIONS_KEY", "CF_AI_TOKEN", "GEMINI_API_KEY"))


def _today_count(hist):
    d = datetime.date.today().isoformat()
    return sum(1 for x in hist.get("log", []) if x.get("aiposter") and str(x.get("at", "")).startswith(d))


def budget_ok(hist):
    return _today_count(hist) < int(os.getenv("AI_POSTER_MAX_PER_DAY", "12"))


def pick_style(hist, kind):
    used = [x.get("aiposter") for x in hist.get("log", []) if x.get("aiposter")][-12:]
    active = [x.strip() for x in os.getenv("AI_POSTER_STYLES", ",".join(MODERN)).split(",") if x.strip() in STYLES]
    pool = [k for k in active if kind in STYLES[k]["fmt"] and k not in used] or [k for k in active if kind in STYLES[k]["fmt"]]
    forced = os.getenv("AI_POSTER_STYLE", "").strip()
    return forced if forced in STYLES else random.choice(pool)


# ------------------------------------------------------------------ концепт от ИИ-копирайтера
def _concept_prompt(style, d, offer, lang, kind):
    st = STYLES[style]
    base = {k: d.get(k) for k in ("title", "sub", "kicker", "accent", "labels", "scene", "text", "caption") if d.get(k)}
    return (f"Ты — арт-директор и копирайтер топового рекламного агентства. Придумай концепт рекламного постера {LANG_PHRASE[lang]} "
            f"для сервиса Disserio (помощь студентам с учебными работами в Казахстане) в стиле «{st['name']}».\n"
            f"Исходник поста: {json.dumps(base, ensure_ascii=False)[:900]}\n"
            f"Услуга: {offer['name']}, срок от {offer['days']} дн. Цены не называть.\n"
            "Требования: смешно, дерзко или трогательно — с «изюминкой», как вирусные постеры; жизненные ситуации студентов (дедлайн, сессия, "
            "научрук, антиплагиат, защита); без канцелярита; безупречная орфография; не выдумывай скидок, промокодов, отзывов и статистики; "
            "услуги — это помощь и консультации, не «купить диплом».\n"
            "Ответь JSON: {\"headline\": \"2–5 слов, крупный заголовок\", \"accent\": \"одно слово из headline, будет выделено цветом\", "
            "\"sub\": \"подзаголовок или подпись до 8 слов\", \"bullets\": [\"3–4 выноски по 1–3 слова\"], "
            "\"props\": [\"2–3 смешные надписи на предметах (кружка, стикер, тетрадь) по 1–3 слова\"], \"cta\": \"призыв 2–4 слова\", "
            "\"hero\": \"герой постера на английском (например: a tired female student with a messy bun; a confident male student in a hoodie)\", "
            "\"scene\": \"что происходит, на английском, 1–2 предложения, конкретный визуальный сюжет под стиль\"}")


def _v_concept(x):
    assert isinstance(x, dict) and x.get("headline") and x.get("hero") and x.get("scene")
    assert 1 <= len(x["headline"].split()) <= 6
    x["bullets"] = [b for b in (x.get("bullets") or []) if isinstance(b, str) and b.strip()][:4]
    x["props"] = [b for b in (x.get("props") or []) if isinstance(b, str) and b.strip()][:3]
    assert len(x["bullets"]) >= 2
    for b in x["bullets"] + x["props"]:
        assert len(b.split()) <= 5


def build_prompt(style, c, lang, kind):
    q = lambda xs: "; ".join(f"'{s}'" for s in xs) if xs else "none"
    acc = c.get("accent") or c["headline"].split()[-1]
    if acc.lower() not in c["headline"].lower():
        acc = c["headline"].split()[-1]
    body = STYLES[style]["tpl"].format(H=c["headline"], A=acc, S=c.get("sub", ""), B=q(c["bullets"]), P=q(c["props"]), C=c.get("cta", ""),
                                       W=c["hero"], X=c["scene"])
    ar = "vertical 9:16 story" if kind == "story" else "vertical 4:5 Instagram post"
    return (f"{body}\nFormat: {ar}. All visible text must be in {LANGNAME[lang]}, spelled EXACTLY as given in quotes, no other words, no lorem ipsum, "
            f"no English text. Keep text inside safe margins, large and perfectly legible. Leave the bottom 8% of the image as a plain solid {STYLES[style]['foot']} "
            f"strip with nothing on it. {SAFE}")


# ------------------------------------------------------------------ Gemini Image + проверка надписей
def _post(url, body, timeout=180):
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return json.loads(r.read())


def _models(key):
    want = [m.strip() for m in os.getenv("GEMINI_IMAGE_MODEL", "").split(",") if m.strip()]
    try:
        req = urllib.request.Request(f"{API}/models?key={key}&pageSize=300", headers={"User-Agent": UA})
        names = [m["name"].split("/", 1)[1] for m in json.loads(urllib.request.urlopen(req, timeout=30).read()).get("models", [])
                 if "generateContent" in m.get("supportedGenerationMethods", [])]
    except Exception as e:
        print(f"[aiposter] список моделей: {e}")
        names = []
    order = want or PREF
    ok = [m for m in order if m in names] or [m for m in names if "image" in m and "imagen" not in m]
    return ok[:3]


IMG_ORDER = "pollinations:gptimage,pollinations:imagen-4,pollinations:grok-imagine,pollinations:flux-2-dev,cloudflare:flux-2-klein-9b,gemini"


def _pollinations(model, prompt, kind):
    """Pollinations.ai — бесплатные ежедневные баллы (ключ sk_… из enter.pollinations.ai в секрете POLLINATIONS_KEY)."""
    key = os.getenv("POLLINATIONS_KEY", "").strip()
    w, h = (1024, 1792) if kind == "story" else (1024, 1280)
    hdr = {"Content-Type": "application/json", "User-Agent": UA}
    if key:
        hdr["Authorization"] = f"Bearer {key}"
    # POST (OpenAI-совместимый) — длинный промпт не влезает в адрес; при ошибке пробуем GET
    try:
        body = {"model": model, "prompt": prompt, "size": f"{w}x{h}", "n": 1, "quality": os.getenv("POLLINATIONS_QUALITY", "medium"), "response_format": "b64_json"}
        req = urllib.request.Request("https://gen.pollinations.ai/v1/images/generations", data=json.dumps(body).encode(), headers=hdr)
        with urllib.request.urlopen(req, timeout=240) as r:
            d = json.loads(r.read())
        it = (d.get("data") or [{}])[0]
        if it.get("b64_json"):
            return base64.b64decode(it["b64_json"])
        if it.get("url"):
            return urllib.request.urlopen(urllib.request.Request(it["url"], headers={"User-Agent": UA}), timeout=120).read()
    except urllib.error.HTTPError as e:
        print(f"[aiposter] pollinations/{model} POST: HTTP {e.code} {e.read().decode(errors='ignore')[:200]}")
        if e.code in (401, 402, 403, 429):
            return None
    except Exception as e:
        print(f"[aiposter] pollinations/{model} POST: {type(e).__name__} {str(e)[:150]}")
    q = urllib.parse.quote(prompt[:1800])
    url = f"https://gen.pollinations.ai/image/{q}?model={model}&width={w}&height={h}&quality={os.getenv("POLLINATIONS_QUALITY", "medium")}&seed=-1&nologo=true"
    try:
        req = urllib.request.Request(url, headers={k: v for k, v in hdr.items() if k != "Content-Type"})
        with urllib.request.urlopen(req, timeout=240) as r:
            data = r.read()
        return data if data[:4] in (b"\x89PNG", b"\xff\xd8\xff\xe0", b"\xff\xd8\xff\xe1", b"\xff\xd8\xff\xdb", b"RIFF") or len(data) > 50000 else None
    except urllib.error.HTTPError as e:
        print(f"[aiposter] pollinations/{model} GET: HTTP {e.code} {e.read().decode(errors='ignore')[:200]}")
    except Exception as e:
        print(f"[aiposter] pollinations/{model} GET: {type(e).__name__} {str(e)[:150]}")
    return None


def _cloudflare(model, prompt, kind):
    """Cloudflare Workers AI — 10 000 бесплатных «нейронов» в день (CF_ACCOUNT_ID + CF_AI_TOKEN)."""
    acc, tok = os.getenv("CF_ACCOUNT_ID", "").strip(), os.getenv("CF_AI_TOKEN", "").strip()
    if not (acc and tok):
        return None
    w, h = (1024, 1792) if kind == "story" else (1024, 1280)
    url = f"https://api.cloudflare.com/client/v4/accounts/{acc}/ai/run/@cf/black-forest-labs/{model}"
    fields = {"prompt": prompt[:2000], "width": str(w), "height": str(h)}
    bnd = "----disserio" + str(random.randint(10**8, 10**9))
    body = b"".join(f'--{bnd}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode() for k, v in fields.items()) + f"--{bnd}--\r\n".encode()
    for data, ctype in ((body, f"multipart/form-data; boundary={bnd}"), (json.dumps({k: (int(v) if v.isdigit() else v) for k, v in fields.items()}).encode(), "application/json")):
        try:
            req = urllib.request.Request(url, data=data, headers={"Authorization": f"Bearer {tok}", "Content-Type": ctype, "User-Agent": UA})
            with urllib.request.urlopen(req, timeout=240) as r:
                raw = r.read()
            if raw[:1] == b"{":
                img = (json.loads(raw).get("result") or {}).get("image")
                if img:
                    return base64.b64decode(img)
            elif len(raw) > 20000:
                return raw
        except urllib.error.HTTPError as e:
            print(f"[aiposter] cloudflare/{model}: HTTP {e.code} {e.read().decode(errors='ignore')[:200]}")
        except Exception as e:
            print(f"[aiposter] cloudflare/{model}: {type(e).__name__} {str(e)[:150]}")
    return None


def _gemini(prompt, kind):
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        return None, None
    ar = "9:16" if kind == "story" else "4:5"
    for model in _models(key):
        for cfg in ({"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": ar, "imageSize": "2K"}},
                    {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": ar}}):
            try:
                d = _post(f"{API}/models/{model}:generateContent?key={key}", {"contents": [{"parts": [{"text": prompt}]}], "generationConfig": cfg})
                for part in d["candidates"][0]["content"]["parts"]:
                    if "inlineData" in part:
                        return base64.b64decode(part["inlineData"]["data"]), model
                break
            except urllib.error.HTTPError as e:
                print(f"[aiposter] gemini/{model}: HTTP {e.code} {e.read().decode(errors='ignore')[:160]}")
                if e.code == 400 and "imageSize" in json.dumps(cfg):
                    continue
                break
            except Exception as e:
                print(f"[aiposter] gemini/{model}: {type(e).__name__} {str(e)[:150]}")
                break
    return None, None


DEAD = set()   # провайдеры, которые в этом запуске уже отказали (лимит, нет ключа) — не дёргаем повторно


_ORDER = None


def _poll_models():
    """Список моделей Pollinations меняется: берём актуальный, без платных. None — список недоступен."""
    try:
        req = urllib.request.Request("https://gen.pollinations.ai/image/models", headers={"User-Agent": UA})
        d = json.loads(urllib.request.urlopen(req, timeout=30).read())
        out = []
        for m in d if isinstance(d, list) else d.get("models", d.get("data", [])):
            if isinstance(m, str):
                out.append((m, [], False))
            elif isinstance(m, dict):
                paid = bool(m.get("paid_only") or m.get("paidOnly") or m.get("tier") in ("paid", "pro"))
                out.append((m.get("name") or m.get("id"), m.get("aliases") or [], paid))
        return [x for x in out if x[0]]
    except Exception as e:
        print(f"[aiposter] список моделей Pollinations недоступен: {type(e).__name__}")
        return None


def order():
    """IMG_ORDER, сверенный с живым списком Pollinations; без ключа POLLINATIONS_KEY Pollinations пропускаем (отвечает 401)."""
    global _ORDER
    if _ORDER is not None:
        return _ORDER
    base = [x.strip() for x in os.getenv("IMG_ORDER", IMG_ORDER).split(",") if x.strip()]
    if not os.getenv("POLLINATIONS_KEY", "").strip():
        print("[aiposter] нет секрета POLLINATIONS_KEY — Pollinations пропускаю")
        base = [x for x in base if not x.startswith("pollinations:")]
    else:
        ms = _poll_models()
        if ms:
            names = {n: paid for n, al, paid in ms for n in [n] + list(al)}
            keep = [x for x in base if not x.startswith("pollinations:") or x.split(":", 1)[1] in names]
            free = [f"pollinations:{n}" for n, al, paid in ms if not paid and f"pollinations:{n}" not in keep
                    and any(t in n for t in ("gpt", "imagen", "flux", "seedream", "nano", "grok", "kontext", "zimage", "qwen"))][:3]
            first = [x for x in keep if x.startswith("pollinations:")] + free
            keep = first + [x for x in keep if not x.startswith("pollinations:")]
            print("[aiposter] модели:", ", ".join(keep))
            base = keep
    if not os.getenv("CF_AI_TOKEN", "").strip() or not os.getenv("CF_ACCOUNT_ID", "").strip():
        base = [x for x in base if not x.startswith("cloudflare:")]
    _ORDER = base
    return base


def draw(prompt, kind, start=0):
    """Перебираем бесплатные генераторы по порядку IMG_ORDER. Возвращает (bytes, имя, индекс)."""
    order_ = order()
    for i in range(start, len(order_)):
        name = order_[i]
        if name in DEAD:
            continue
        prov, _, model = name.partition(":")
        data = None
        if prov == "pollinations":
            data = _pollinations(model, prompt, kind)
        elif prov == "cloudflare":
            data = _cloudflare(model, prompt, kind)
        elif prov == "gemini":
            data, m = _gemini(prompt, kind)
            name = f"gemini:{m}" if m else name
        if data and len(data) > 20000:
            return data, name, i
        DEAD.add(order_[i])
    return None, None, len(order_)


def _norm(s):
    return re.sub(r"[^0-9a-zа-яёәғқңөұүһі]+", " ", s.lower().replace("ё", "е")).strip()


def read_text(img_bytes):
    """Gemini читает все надписи на картинке (работает и на бесплатном ключе)."""
    key = os.getenv("GEMINI_API_KEY", "").strip()
    for model in [m.strip() for m in os.getenv("GEMINI_OCR_MODEL", "gemini-3.5-flash-lite,gemini-3.8-flash,gemini-flash-latest").split(",") if m.strip()]:
        try:
            d = _post(f"{API}/models/{model}:generateContent?key={key}", {"contents": [{"parts": [
                {"inline_data": {"mime_type": "image/png", "data": base64.b64encode(img_bytes).decode()}},
                {"text": "Transcribe ALL text visible in this image exactly as written, letter by letter, including mistakes. One text element per line. No comments."}]}],
                "generationConfig": {"temperature": 0}}, timeout=90)
            return "\n".join(p.get("text", "") for p in d["candidates"][0]["content"]["parts"])
        except Exception as e:
            print(f"[aiposter] OCR {model}: {str(e)[:120]}")
    return None


def check(img_bytes, c):
    """Сверяем заголовок, выноски и надписи. Возвращает (ok, оценка, отчёт)."""
    ocr = read_text(img_bytes)
    if ocr is None:  # проверить надписи нечем — не рискуем опечатками на публикации
        return False, 0.0, "OCR недоступен — надписи не проверены"
    words = _norm(ocr).split()
    text = " ".join(words)

    def score(s):
        t = _norm(s)
        if not t:
            return 1.0
        n = len(t.split())
        best = 0.0
        for i in range(max(1, len(words) - n + 1)):
            best = max(best, difflib.SequenceMatcher(None, t, " ".join(words[i:i + n])).ratio())
        return best if words else 0.0

    h = score(c["headline"])
    others = [score(x) for x in c["bullets"] + c["props"] + ([c["sub"]] if c.get("sub") else [])]
    avg = sum(others) / len(others) if others else 1.0
    ok = h >= 0.96 and avg >= 0.85
    return ok, round(min(h, avg), 3), f"заголовок {h:.2f}, остальное {avg:.2f}; распознано: {text[:160]}"


# ------------------------------------------------------------------ фирменная плашка
def _font(name, size):
    for n in (name, "Montserrat.ttf"):
        p = os.path.join(FONTS, n)
        if os.path.exists(p):
            try:
                f = ImageFont.truetype(p, size)
                try:
                    f.set_variation_by_name("Bold")
                except Exception:
                    pass
                return f
            except Exception:
                pass
    return ImageFont.load_default()


def footer(img, style):
    W, H = img.size
    bh = int(min(H, W * 1.25) * 0.075)
    col = STYLES[style]["foot"]
    light = sum(int(col[i:i + 2], 16) for i in (1, 3, 5)) > 420
    fg, sub = ("#111111", "#444444") if light else ("#FFFFFF", "#D9D9D9")
    d = ImageDraw.Draw(img)
    d.rectangle([0, H - bh, W, H], fill=col)
    d.rectangle([0, H - bh, W, H - bh + max(3, H // 400)], fill="#FF7417")
    f1, f2 = _font("InterDisplay-Black.otf", int(bh * 0.40)), _font("InterDisplay-SemiBold.otf", int(bh * 0.26))
    pad = int(W * 0.05)
    y = H - bh / 2
    d.text((pad, y), "DISSERIO", font=f1, fill=fg, anchor="lm")
    wa = config.WHATSAPP
    right = f"disserio.com  ·  WhatsApp +{wa[0]} {wa[1:4]} {wa[4:7]} {wa[7:9]} {wa[9:]}"
    d.text((W - pad, y), right, font=f2, fill=sub, anchor="rm")
    return img


# ------------------------------------------------------------------ главная функция
def make(hist, d, offer, lang, kind, out_path, renderer=None):
    """kind: post | story. Возвращает (PIL.Image, meta) или (None, причина).
    Если нейросеть ошиблась в надписях (или проверить их нечем) и передан renderer — рисуем чистую сцену без текста
    и набираем наш точный текст типографикой стиля (hybrid.py)."""
    if not enabled():
        return None, "выключено или нет GEMINI_API_KEY"
    if not budget_ok(hist):
        return None, "дневной лимит ИИ-постеров исчерпан"
    style = pick_style(hist, kind)
    c, ai = generate_json("Ты — сильный арт-директор и копирайтер. Отвечай только JSON.", _concept_prompt(style, d, offer, lang, kind), _v_concept)
    if not c:
        return None, "ИИ не придумал концепт"
    prompt = build_prompt(style, c, lang, kind)
    if renderer is not None and os.getenv("AI_NATIVE_TEXT", "0") != "1":
        # Основной режим: нейросеть рисует только сцену, текст набираем сами — без опечаток и в современной типографике
        import hybrid as HY
        scene = STYLES[style]["tpl"].format(H="", A="", S="", B="", P=", ".join(c.get("props") or []), C="", W=c["hero"], X=c["scene"])
        clean, cmodel, _ = draw(HY.clean_prompt(scene, style, kind), kind, 0)
        if not clean:
            return None, "бесплатные генераторы недоступны (проверьте CF_AI_TOKEN)"
        raw = out_path + ".clean.png"
        open(raw, "wb").write(clean)
        c2 = dict(c, lang=lang, price=None, days=(offer or {}).get("days"))
        HY.compose(renderer, raw, c2, style, kind, out_path)
        img = Image.open(out_path).convert("RGB")
        img.save(out_path, quality=94, subsampling=0)
        print(f"[aiposter] {style}: сцена {cmodel} + наш текст")
        return img, {"aiposter": style, "img_model": cmodel, "mode": "hybrid", "concept_ai": ai, "headline": c["headline"]}
    tries = int(os.getenv("AI_POSTER_TRIES", "3"))
    best, pos = None, 0
    for n in range(tries):
        data, model, pos = draw(prompt, kind, pos)
        if not data:
            break
        ok, sc, rep = check(data, c)
        print(f"[aiposter] {style} {model} попытка {n + 1}: {'OK' if ok else 'ошибки в тексте'} — {rep}")
        if best is None or sc > best[1]:
            best = (data, sc, model)
        if ok:
            break
        if n % 2 == 1:
            pos += 1            # две неудачи подряд у одной модели — пробуем следующую
    if best is None:
        return None, "бесплатные генераторы недоступны (проверьте POLLINATIONS_KEY и CF_AI_TOKEN)"
    data, sc, model = best
    if sc < float(os.getenv("AI_POSTER_MIN_SCORE", "0.9")):
        if renderer is None:
            return None, f"текст на картинке с ошибками (оценка {sc}) — берём запасной дизайн"
        import hybrid as HY
        clean, cmodel, _ = draw(HY.clean_prompt(prompt, style, kind), kind, 0)
        if not clean:
            return None, f"текст с ошибками (оценка {sc}), чистая сцена не нарисовалась — берём запасной дизайн"
        raw = out_path + ".clean.png"
        open(raw, "wb").write(clean)
        HY.compose(renderer, raw, c, style, kind, out_path)
        img = footer(Image.open(out_path).convert("RGB"), style)
        img.save(out_path, quality=94, subsampling=0)
        print(f"[aiposter] гибрид: сцена {cmodel} + наш точный текст ({style})")
        return img, {"aiposter": style, "img_model": cmodel, "mode": "hybrid", "concept_ai": ai, "headline": c["headline"]}
    tmp = out_path + ".raw.png"
    open(tmp, "wb").write(data)
    img = Image.open(tmp).convert("RGB")
    W, H = (1080, 1920) if kind == "story" else (1080, 1350)
    r = max(W / img.width, H / img.height)
    img = img.resize((round(img.width * r), round(img.height * r)), Image.LANCZOS)
    l, t = (img.width - W) // 2, (img.height - H) // 2
    img = footer(img.crop((l, t, l + W, t + H)), style)
    img.save(out_path, quality=94, subsampling=0)
    return img, {"aiposter": style, "img_model": model, "text_score": sc, "concept_ai": ai, "headline": c["headline"]}
