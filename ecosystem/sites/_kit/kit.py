"""Общий каркас сайтов DISSERIO (только «семья»): <head>, шапка со знаком, язык, тема, подвал, формы заявок.
Композиция, сетка, типографика, палитра и главное взаимодействие — у каждого сайта свои (ecosystem/sites/<uid>/).
Сайт передаёт: uid, языки, токены обеих тем (для проверки контраста), шрифты, пункты меню и HTML страниц."""
import re
import hashlib, html, json, os, shutil, sys

KIT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, KIT)
from family import SITES, GROUPS, host  # noqa: E402

E = html.escape
REPO = os.path.dirname(os.path.dirname(os.path.dirname(KIT)))
BRAND = os.path.join(REPO, "DISSERIO", "BRAND")
sys.path.insert(0, os.path.join(BRAND, "v3"))
from make_mark import mark  # noqa: E402

LANG_NAMES = {"ru": "Русский", "kk": "Қазақша", "en": "English", "de": "Deutsch", "es": "Español", "fr": "Français", "it": "Italiano", "pt": "Português", "nl": "Nederlands", "pl": "Polski", "tr": "Türkçe", "uk": "Українська",
              "id": "Bahasa Indonesia", "vi": "Tiếng Việt", "zh": "中文", "ja": "日本語", "ko": "한국어", "ar": "العربية", "hi": "हिन्दी", "th": "ไทย", "cs": "Čeština", "sv": "Svenska", "he": "עברית", "fa": "فارسی", "ro": "Română", "hu": "Magyar",
              "el": "Ελληνικά", "fi": "Suomi", "da": "Dansk", "nb": "Norsk", "sk": "Slovenčina", "hr": "Hrvatski", "sr": "Српски", "bg": "Български", "ms": "Bahasa Melayu", "lt": "Lietuvių", "lv": "Latviešu", "et": "Eesti", "bn": "বাংলা", "sw": "Kiswahili"}
RTL = {"ar", "he", "fa"}
WHISPER = {"ru": "russian", "en": "english", "kk": "kazakh", "de": "german", "es": "spanish", "fr": "french", "it": "italian", "pt": "portuguese", "nl": "dutch", "pl": "polish", "tr": "turkish", "uk": "ukrainian", "id": "indonesian", "vi": "vietnamese", "zh": "chinese", "ja": "japanese", "ko": "korean", "ar": "arabic", "hi": "hindi", "th": "thai", "cs": "czech", "sv": "swedish", "he": "hebrew", "fa": "persian", "ro": "romanian", "hu": "hungarian", "el": "greek", "fi": "finnish", "da": "danish", "nb": "norwegian", "sk": "slovak", "hr": "croatian", "sr": "serbian", "bg": "bulgarian", "ms": "malay", "lt": "lithuanian", "lv": "latvian", "et": "estonian", "bn": "bengali", "sw": "swahili"}
T = {  # строки каркаса
    "skip": {"ru": "К содержимому", "kk": "Мазмұнға өту", "en": "Skip to content"},
    "theme": {"ru": "Тема", "kk": "Тақырып", "en": "Theme"},
    "lang": {"ru": "Язык", "kk": "Тіл", "en": "Language"},
    "menu": {"ru": "Меню", "kk": "Мәзір", "en": "Menu"},
    "family": {"ru": "Экосистема DISSERIO", "kk": "DISSERIO экожүйесі", "en": "DISSERIO ecosystem"},
    "portal": {"ru": "Главный сайт", "kk": "Басты сайт", "en": "Main site"},
    "privacy": {"ru": "Конфиденциальность", "kk": "Құпиялылық", "en": "Privacy"},
    "contacts": {"ru": "Контакты", "kk": "Байланыс", "en": "Contacts"},
    "footer": {"ru": "© DISSERIO. Независимый сервис.", "kk": "© DISSERIO. Тәуелсіз сервис.", "en": "© DISSERIO. Independent service."},
}

# публичный ключ Supabase (не секрет: доступ ограничен RLS и функцией submit_lead); URL проекта
SUPABASE_URL = "https://usxuksdjzqyhwhdqnncj.supabase.co"
SUPABASE_KEY_FILE = os.path.join(KIT, "supabase_publishable.txt")


def _pack(uid, lang):
    """Перевод одного сайта (или каркаса): файл, который делает portfolio/tools/translate.mjs — комментарий и export default {json};"""
    p = os.path.join(os.path.dirname(KIT), uid, "i18n", f"{lang}.mjs")
    if not os.path.exists(p): return None
    s = open(p, encoding="utf-8").read(); return json.loads(s[s.index("export default") + 14:].strip().rstrip(";"))


def texts(ns):
    """Все словари сайта, где тексты лежат по языкам: {имя: {ru:…, en:…}}."""
    return {k: v for k, v in ns.items() if isinstance(v, dict) and "ru" in v and "en" in v and not k.startswith("_") and k not in ns.get("NOT_TEXT", ())}


def languages(uid, ns):
    """Языки сайта: три своих и все, для которых готов перевод сайта и каркаса. Дописывает переводы в словари сайта."""
    out = ["ru", "en", "kk"]; have = texts(ns)
    for l in LANG_NAMES:
        if l in out: continue
        p, k = _pack(uid, l), _pack("_kit", l)
        if not p or not k or any(n not in p for n in have): continue
        for n, d in have.items():
            v = p[n]; d[l] = {**d["en"], **v} if isinstance(v, dict) else v
        for n in ns.get("NOT_TEXT", ()): ns[n].setdefault(l, ns[n]["en"])
        for n, d in (("T", T), ("FORM_T", FORM_T)):
            for q in d: d[q][l] = k[n][q]
        NF[l] = tuple(k["NF"]); KITJS[l] = k["JS"]
        for g in GROUPS: GROUPS[g][l] = k["GROUPS"][g]
        for u, _, n in SITES: n[l] = k["SITES"][u]
        out.append(l)
    return out


KITJS = {}


def t(key, lang):
    return T[key].get(lang) or T[key]["ru"]


def url(lang, path=""):
    """Русский — в корне, остальные языки — с префиксом."""
    path = path.strip("/")
    pre = "" if lang == "ru" else f"/{lang}"
    return f"{pre}/{path}/" if path else (pre + "/" if pre else "/")


def asset_hash(*dirs):
    h = hashlib.sha256()
    for d in dirs:
        for root, _, files in sorted(os.walk(d)):
            for f in sorted(files):
                h.update(open(os.path.join(root, f), "rb").read())
    return h.hexdigest()[:10]


def tokens_style(light, dark):
    """Переменные для проверки контраста (check_units) и мгновенной темы до загрузки CSS."""
    def block(t_):
        return ";".join(f"--{k}:{v}" for k, v in t_.items())
    return (f"<style>:root{{{block(light)}}}[data-theme=dark]{{{block(dark)}}}"
            f"@media (prefers-color-scheme:dark){{[data-theme=auto]{{{block(dark)}}}}}</style>")


def family_footer(uid, lang):
    cols = ""
    for g in ("services", "tools", "products"):
        items = "".join(f'<li><a href="https://{host(s)}/"{" aria-current=\"page\"" if s == uid else ""}>{E(n.get(lang, n["ru"]))}</a></li>'
                        for s, grp, n in SITES if grp == g)
        cols += f'<div><h2>{E(GROUPS[g][lang])}</h2><ul>{items}</ul></div>'
    return cols


# Working areas that scripts fill on start: they stay invisible (and keep their place) until the scripts have run, so nothing jumps.
GATE = {"bots": ".b-app", "dev": "#bench", "grow": ".g-app", "passport": ".pp-app", "plant": ".pl-stage,.pl-work", "post": ".p-plan", "store": ".s-cat", "video": ".v-studio", "visibility": ".v-app", "write": "#check"}
USED = []


def fit_title(t, most=62):
    """Поисковик обрезает заголовок около 60 знаков: сначала уходит имя бренда в конце, потом последние пункты перечня после двоеточия."""
    wide = lambda x: sum(2 if re.match(r"[\u1100-\u11ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]", c) else 1 for c in x)
    if wide(t) <= most: return t
    t = re.sub(r"\s+\|\s+DISSERIO[^|]*$", "", t)
    if wide(t) <= most: return t
    cut = re.sub(r"\s+[—–]\s+[^—–]+$", "", t)
    if cut != t and wide(cut) >= 24:
        t = cut
        if wide(t) <= most: return t
    m = re.search(r"[:：]\s?", t)
    if not m: return t
    head, items = t[:m.start()], re.split(r"(?<=[،、，])\s?|(?<=,)\s+", t[m.end():])
    while len(items) > 1 and wide(head + m.group(0) + " ".join(items)) > most: items.pop()
    rest = re.sub(r"[,،、，]\s*$", "", " ".join(items))
    full = head + m.group(0) + rest
    return head if wide(full) > most + 8 and wide(head) > 18 else full


def doc(*, site, lang, path, title, desc, body, robots, langs, ahash, nav=(), ld=(), extra_head="", body_class=""):
    """Полная страница. site: dict(uid, name{lang}, light, dark, fonts[preload], theme_color(light,dark))."""
    uid = site["uid"]; h = host(uid)
    canon = f"https://{h}{url(lang, path)}"
    alts = "".join(f'<link rel="alternate" hreflang="{l}" href="https://{h}{url(l, path)}">' for l in langs)
    if len(langs) > 1: alts += f'<link rel="alternate" hreflang="x-default" href="https://{h}{url(langs[0], path)}">'
    ld_html = "".join('<script type="application/ld+json">' + json.dumps(x, ensure_ascii=False).replace("</", "<\\/") + "</script>" for x in ld)
    # Fonts of the page's own alphabet come first: a Russian page used to preload only Latin letters and then jumped.
    want = [f"{g}-{x}.woff2" for g in USED[:2] for x in (("cyrillic", "latin") if lang in ("ru", "kk", "uk", "bg", "sr") else ("latin",))] or site.get("preload", [])
    pre = "".join(f'<link rel="preload" href="/assets/f/{f}" as="font" type="font/woff2" crossorigin>' for f in want if os.path.exists(os.path.join(KIT, "fonts", f)))
    gate = GATE.get(uid)
    if gate: pre += "<script>document.documentElement.classList.add('js')</script><style>" + ",".join(f"html.js:not(.up) {q}" for q in gate.split(",")) + "{visibility:hidden;min-height:92vh}</style>"
    navh = "".join(f'<a href="{E(hr)}">{E(lb)}</a>' for hr, lb in nav)
    lang_menu = ""
    if len(langs) > 1:
        items = "".join(f'<li><a href="{url(l, path)}" hreflang="{l}" lang="{l}" data-setlang="{l}"{" aria-current=\"true\"" if l == lang else ""}>{LANG_NAMES[l]}</a></li>' for l in langs)
        lang_menu = (f'<details class="k-lang"><summary aria-label="{t("lang", lang)}"><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/>'
                     f'<path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><span>{lang.upper()}</span></summary><ul>{items}</ul></details>')
    mk = mark(True, "km" + uid[:3]).replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">', '<svg class="k-mk" viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">')
    name = site["name"].get(lang, site["name"]["ru"])
    tl, td = site.get("theme_color", (site["light"]["bg"], site["dark"]["bg"]))
    return f"""<!doctype html>
<html lang="{lang}"{" dir=\"rtl\"" if lang in RTL else ""} data-theme="auto"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{E(fit_title(title))}</title><meta name="description" content="{E(desc)}"><meta name="robots" content="{robots}">
<link rel="canonical" href="{canon}">{alts}
<meta property="og:type" content="website"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{canon}"><meta property="og:image" content="https://{h}/assets/og.png">
<meta name="theme-color" content="{tl}" media="(prefers-color-scheme: light)"><meta name="theme-color" content="{td}" media="(prefers-color-scheme: dark)">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">
<script>try{{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
{tokens_style(site["light"], site["dark"])}{pre}
<link rel="stylesheet" href="/assets/kit.css?v={ahash}"><link rel="stylesheet" href="/assets/site.css?v={ahash}">{extra_head}{ld_html}</head>
<body class="{body_class}">
<a class="k-skip" href="#main">{t("skip", lang)}</a>
<header class="k-top"><div class="k-top-in"><a class="k-brand" href="{url(lang)}">{mk}<b>DISSERIO</b><span>{E(name)}</span></a>
<nav class="k-nav" aria-label="{t("menu", lang)}">{navh}</nav>
<div class="k-tools">{lang_menu}<button type="button" class="k-theme" data-theme-toggle aria-label="{t("theme", lang)}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle class="sun" cx="12" cy="12" r="4.2" fill="currentColor"/><g class="rays" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></g><path class="moon" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor"/><path class="auto" d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/><circle class="auto" cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
<button type="button" class="k-burger" aria-label="{t("menu", lang)}" aria-expanded="false" data-burger><span></span><span></span></button></div></div></header>
<main id="main">{body}</main>
<footer class="k-foot"><div class="k-foot-in"><div class="k-foot-brand"><a class="k-brand" href="https://disserio.com/">{mk}<b>DISSERIO</b></a><p>{t("family", lang)}</p><p><a href="https://disserio.com/">{t("portal", lang)}</a> · <a href="https://disserio.com/kontakty/">{t("contacts", lang)}</a></p></div>{family_footer(uid, lang)}<p class="k-copy">{t("footer", lang)}</p></div></footer>
<script>window.__K={{lang:"{lang}",site:"{uid}",sb:"{SUPABASE_URL}",key:"{site.get('sb_key', '')}"{(",t:" + json.dumps(KITJS[lang], ensure_ascii=False).replace("</", "<\\/")) if lang in KITJS else ""}}}</script>
<script src="/assets/kit.js?v={ahash}" defer></script><script src="/assets/lang.js?v={ahash}" defer></script>{site.get("scripts_html", "")}
</body></html>
"""


def copy_assets(site_dir, d, fonts, font_css=""):
    """kit.css/kit.js + ассеты сайта + выбранные шрифты из общего пула ecosystem/sites/_kit/fonts."""
    dst = os.path.join(d, "assets")
    if os.path.exists(dst): shutil.rmtree(dst)
    shutil.copytree(os.path.join(site_dir, "assets"), dst)
    for f in ("kit.css", "kit.js"): shutil.copy(os.path.join(KIT, f), os.path.join(dst, f))
    shutil.copy(os.path.join(REPO, "portfolio", "tools", "lang.js"), os.path.join(dst, "lang.js"))  # панель языков одна на все сайты
    os.makedirs(os.path.join(dst, "f"), exist_ok=True)
    for f in fonts: shutil.copy(os.path.join(KIT, "fonts", f), os.path.join(dst, "f", f))
    for f in ("apple-touch-icon.png",):
        shutil.copy(os.path.join(BRAND, "png", f), os.path.join(dst, f))
    if font_css:
        sc = os.path.join(dst, "site.css"); body = open(sc, encoding="utf-8").read()
        open(sc, "w", encoding="utf-8").write(font_css + "\n" + body)
    og = os.path.join(BRAND, "png", "og-image.png")
    if not os.path.exists(os.path.join(dst, "og.png")): shutil.copy(og, os.path.join(dst, "og.png"))
    return asset_hash(os.path.join(site_dir, "assets"), KIT)


def sb_key():
    return open(SUPABASE_KEY_FILE).read().strip() if os.path.exists(SUPABASE_KEY_FILE) else ""


RANGES = {
    "cyrillic-ext": "U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F,U+FE2E-FE2F",
    "cyrillic": "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116",
    "latin-ext": "U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF",
    "latin": "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD",
}


def fonts(families):
    """families: [(имя в CSS, префикс в пуле)]. Возвращает (CSS @font-face, список файлов для копирования)."""
    USED[:] = [pre for _, pre in families]
    pool = os.path.join(KIT, "fonts"); css = []; files = []
    for name, pre in families:
        for sub in ("cyrillic-ext", "cyrillic", "latin-ext", "latin"):
            var = f"{pre}-{sub}.woff2"
            if os.path.exists(os.path.join(pool, var)):
                files.append(var)
                css.append(f'@font-face{{font-family:"{name}";font-style:normal;font-display:swap;font-weight:100 900;src:url(f/{var}) format("woff2");unicode-range:{RANGES[sub]}}}')
            else:
                for w in (400, 600, 700):
                    st = f"{pre}-{sub}-{w}.woff2"
                    if os.path.exists(os.path.join(pool, st)):
                        files.append(st)
                        css.append(f'@font-face{{font-family:"{name}";font-style:normal;font-display:swap;font-weight:{w};src:url(f/{st}) format("woff2");unicode-range:{RANGES[sub]}}}')
    return "\n".join(css), files


FORM_T = {
    "name": {"ru": "Как к вам обращаться", "kk": "Сізге қалай жүгінейік", "en": "Your name"},
    "contact": {"ru": "Телефон, Telegram или почта", "kk": "Телефон, Telegram немесе пошта", "en": "Phone, Telegram or email"},
    "message": {"ru": "Задача", "kk": "Тапсырма", "en": "What you need"},
    "deadline": {"ru": "Срок", "kk": "Мерзім", "en": "Deadline"},
    "budget": {"ru": "Бюджет", "kk": "Бюджет", "en": "Budget"},
    "files": {"ru": "Файлы — перетащите или выберите (до 20 МБ каждый)", "kk": "Файлдар — сүйреңіз немесе таңдаңыз (әрқайсысы 20 МБ дейін)", "en": "Files — drop or choose (up to 20 MB each)"},
    "consent": {"ru": "Согласен на обработку контактов для ответа по заявке. Файлы видит только команда DISSERIO.", "kk": "Өтінім бойынша жауап беру үшін байланыс деректерін өңдеуге келісемін. Файлдарды тек DISSERIO командасы көреді.", "en": "I agree that my contact details are used to answer this request. Only the DISSERIO team sees the files."},
    "send": {"ru": "Отправить заявку", "kk": "Өтінім жіберу", "en": "Send request"},
    "opt": {"ru": "необязательно", "kk": "міндетті емес", "en": "optional"},
}


def lead_form(lang, service, *, fields=("name", "contact", "message"), files=True, placeholder="", extra=""):
    """Форма заявки: kit.js отправляет её в Supabase (файлы — в приватное хранилище)."""
    ft = lambda k: E(FORM_T[k][lang])
    req = {"contact", "message"}
    parts = []
    for f in fields:
        r = f in req
        lab = f'<span>{ft(f)}{"" if r else f" <small>({ft("opt")})</small>"}</span>'
        if f == "message":
            ctl = f'<textarea name="message" required maxlength="4000" placeholder="{E(placeholder)}"></textarea>'
        else:
            ac = {"name": "name", "contact": "email"}.get(f, "off")
            ctl = f'<input name="{f}" {"required" if r else ""} maxlength="200" autocomplete="{ac}">'
        parts.append(f'<label class="k-field">{lab}{ctl}</label>')
    fl = (f'<label class="k-files"><input type="file" name="files" multiple><span>{ft("files")}</span></label><ul class="k-filelist"></ul>' if files else "")
    return (f'<form class="k-form" data-lead data-service="{E(service)}" novalidate>{"".join(parts)}{extra}{fl}'
            f'<div class="k-hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div>'
            f'<label class="k-consent"><input type="checkbox" name="consent" required><span>{ft("consent")}</span></label>'
            f'<button class="k-submit" type="submit">{ft("send")}</button><p class="k-status" role="status" aria-live="polite"></p></form>')


NF = {"ru": ("Страница не найдена", "Такой страницы нет. Возможно, адрес изменился.", "На главную"),
      "kk": ("Бет табылмады", "Мұндай бет жоқ. Мекенжай өзгерген болуы мүмкін.", "Басты бетке"),
      "en": ("Page not found", "There's no page at this address. It may have moved.", "Go to the home page")}


def write_404(d, site, ahash, langs=("ru", "kk", "en")):
    """404 в оформлении сайта (одна страница, язык — русский, ссылки на главные всех языков)."""
    t = NF["ru"]
    links = " · ".join(f'<a href="{url(l, "")}">{E(NF[l][2])}</a>' for l in langs)
    body = f'<section class="k-404"><p class="k-404-code">404</p><h1>{E(t[0])}</h1><p>{E(t[1])}</p><p>{links}</p></section>'
    s = dict(site); s["scripts_html"] = ""
    html = doc(site=s, lang="ru", path="404.html", title=t[0], desc=t[1], body=body, robots="noindex,nofollow", langs=[], ahash=ahash, nav=[], ld=[], body_class=s["uid"])
    open(os.path.join(d, "404.html"), "w", encoding="utf-8").write(html)
